const crypto = require('crypto');
const { isSupabaseConfigured, getSupabaseAdmin } = require('./supabase');
const { MP_ROOM_TTL_MS, MP_MAX_ROOMS } = require('./mp-engine');

const memoryRooms = new Map();
const memoryRateLimits = new Map();
const memoryJoinLockouts = new Map();

function getStorageMode() {
  return isSupabaseConfigured() ? 'supabase' : 'memory';
}

function rowToRoom(row) {
  if (!row) return null;
  return {
    code: row.code,
    hostIpKey: row.host_ip_key,
    packId: row.pack_id,
    packTitle: row.pack_title,
    promptIds: Array.isArray(row.prompt_ids) ? row.prompt_ids : [],
    status: row.status,
    currentRound: Number(row.current_round) || 0,
    players: Array.isArray(row.players) ? row.players : [],
    rematchVotes: Array.isArray(row.rematch_votes) ? row.rematch_votes : [],
    updatedAt: row.updated_at ? new Date(row.updated_at).getTime() : Date.now(),
    rawUpdatedAt: row.updated_at || null
  };
}

function roomToRow(room) {
  return {
    code: room.code,
    host_ip_key: room.hostIpKey,
    pack_id: room.packId,
    pack_title: room.packTitle,
    prompt_ids: room.promptIds,
    status: room.status,
    current_round: room.currentRound,
    players: room.players,
    rematch_votes: Array.isArray(room.rematchVotes) ? room.rematchVotes : Array.from(room.rematchVotes || []),
    updated_at: new Date(room.updatedAt || Date.now()).toISOString()
  };
}

async function pruneStaleRooms() {
  const now = Date.now();
  const cutoff = now - MP_ROOM_TTL_MS;

  if (!isSupabaseConfigured()) {
    const expiredCodes = [];
    for (const [code, room] of memoryRooms.entries()) {
      if (room.updatedAt < cutoff) {
        memoryRooms.delete(code);
        expiredCodes.push(code);
      }
    }
    for (const [key, entry] of memoryRateLimits.entries()) {
      if (entry.resetAt <= now) memoryRateLimits.delete(key);
    }
    for (const [key, entry] of memoryJoinLockouts.entries()) {
      if (entry.lockedUntil <= now && entry.resetAt <= now) memoryJoinLockouts.delete(key);
    }
    return expiredCodes;
  }

  const supabase = getSupabaseAdmin();
  const cutoffIso = new Date(cutoff).toISOString();
  const nowIso = new Date(now).toISOString();

  await supabase.from('mp_rooms').delete().lt('updated_at', cutoffIso);
  await supabase
    .from('mp_rate_limits')
    .delete()
    .lte('reset_at', nowIso)
    .or(`locked_until.is.null,locked_until.lte.${nowIso}`);

  return [];
}

async function countWaitingRoomsForIp(ipKey) {
  if (!isSupabaseConfigured()) {
    let count = 0;
    for (const r of memoryRooms.values()) {
      if (r.status === 'waiting' && r.hostIpKey === ipKey) count += 1;
    }
    return count;
  }

  const supabase = getSupabaseAdmin();
  const { count, error } = await supabase
    .from('mp_rooms')
    .select('code', { count: 'exact', head: true })
    .eq('status', 'waiting')
    .eq('host_ip_key', ipKey);
  if (error) throw new Error(error.message);
  return count || 0;
}

async function countTotalRooms() {
  if (!isSupabaseConfigured()) {
    return memoryRooms.size;
  }

  const supabase = getSupabaseAdmin();
  const { count, error } = await supabase
    .from('mp_rooms')
    .select('code', { count: 'exact', head: true });
  if (error) throw new Error(error.message);
  return count || 0;
}

async function getRoom(code) {
  if (!isSupabaseConfigured()) {
    return memoryRooms.get(code) || null;
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('mp_rooms')
    .select('*')
    .eq('code', code)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return rowToRoom(data);
}

async function generateUniqueRoomCode() {
  await pruneStaleRooms();
  const total = await countTotalRooms();
  if (total >= MP_MAX_ROOMS) return null;

  for (let attempt = 0; attempt < 25; attempt++) {
    const buf = crypto.randomBytes(2).readUInt16BE(0);
    const code = String(1000 + (buf % 9000));
    const existing = await getRoom(code);
    if (!existing) return code;
  }

  if (!isSupabaseConfigured()) {
    for (let n = 0; n < 10000; n++) {
      const code = String(n).padStart(4, '0');
      if (!memoryRooms.has(code)) return code;
    }
  }
  return null;
}

async function createRoom(room) {
  room.updatedAt = Date.now();
  if (!isSupabaseConfigured()) {
    memoryRooms.set(room.code, room);
    return room;
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('mp_rooms')
    .insert(roomToRow(room))
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return rowToRoom(data);
}

async function updateRoom(room) {
  room.updatedAt = Date.now();
  if (!isSupabaseConfigured()) {
    memoryRooms.set(room.code, room);
    return room;
  }

  const supabase = getSupabaseAdmin();
  const row = roomToRow(room);
  const { data, error } = await supabase
    .from('mp_rooms')
    .update({
      pack_id: row.pack_id,
      pack_title: row.pack_title,
      prompt_ids: row.prompt_ids,
      status: row.status,
      current_round: row.current_round,
      players: row.players,
      rematch_votes: row.rematch_votes,
      updated_at: row.updated_at
    })
    .eq('code', room.code)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return rowToRoom(data);
}

/**
 * Atomically reads, mutates, and persists a room using optimistic concurrency
 * control in Supabase (or synchronous mutation in memory) so concurrent player
 * submissions cannot overwrite each other.
 */
async function mutateRoom(code, mutatorFn) {
  const cleanCode = String(code || '').trim();

  if (!isSupabaseConfigured()) {
    const room = memoryRooms.get(cleanCode) || null;
    if (!room) return { status: 'not_found', room: null };
    const outcome = mutatorFn(room) || {};
    if (outcome.abort) return { status: 'aborted', room, ...outcome };
    room.updatedAt = Math.max(Date.now(), (room.updatedAt || 0) + 1);
    memoryRooms.set(cleanCode, room);
    return { status: 'ok', room, ...outcome };
  }

  const supabase = getSupabaseAdmin();
  const maxAttempts = 6;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const { data: current, error: readErr } = await supabase
      .from('mp_rooms')
      .select('*')
      .eq('code', cleanCode)
      .maybeSingle();
    if (readErr) throw new Error(readErr.message);
    if (!current) return { status: 'not_found', room: null };

    const room = rowToRoom(current);
    const prevRawUpdatedAt = current.updated_at;
    const outcome = mutatorFn(room) || {};
    if (outcome.abort) return { status: 'aborted', room, ...outcome };
    if (outcome.noWrite) return { status: 'ok', room, ...outcome };

    room.updatedAt = Math.max(Date.now(), (room.updatedAt || 0) + 1);
    const row = roomToRow(room);
    let query = supabase
      .from('mp_rooms')
      .update({
        pack_id: row.pack_id,
        pack_title: row.pack_title,
        prompt_ids: row.prompt_ids,
        status: row.status,
        current_round: row.current_round,
        players: row.players,
        rematch_votes: row.rematch_votes,
        updated_at: row.updated_at
      })
      .eq('code', cleanCode);

    if (prevRawUpdatedAt) {
      query = query.eq('updated_at', prevRawUpdatedAt);
    }

    const { data: updated, error: writeErr } = await query.select('*').maybeSingle();
    if (writeErr) throw new Error(writeErr.message);
    if (updated) {
      return { status: 'ok', room: rowToRoom(updated), ...outcome };
    }
  }

  throw new Error('Room update conflict, please retry.');
}

async function deleteRoom(code) {
  if (!isSupabaseConfigured()) {
    memoryRooms.delete(code);
    return;
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('mp_rooms').delete().eq('code', code);
  if (error) throw new Error(error.message);
}

async function consumeRateLimit(bucketKey, maxHits, windowMs) {
  const now = Date.now();

  if (!isSupabaseConfigured()) {
    if (memoryRateLimits.size > 5000) await pruneStaleRooms();
    let entry = memoryRateLimits.get(bucketKey);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 1, resetAt: now + windowMs };
      memoryRateLimits.set(bucketKey, entry);
      return { allowed: true, retryAfterSec: 0 };
    }
    entry.count += 1;
    if (entry.count > maxHits) {
      return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
    }
    return { allowed: true, retryAfterSec: 0 };
  }

  const supabase = getSupabaseAdmin();
  const { data: existing } = await supabase
    .from('mp_rate_limits')
    .select('*')
    .eq('bucket_key', bucketKey)
    .maybeSingle();

  const existingResetAt = existing?.reset_at ? new Date(existing.reset_at).getTime() : 0;
  if (!existing || existingResetAt <= now) {
    await supabase.from('mp_rate_limits').upsert({
      bucket_key: bucketKey,
      hits: 1,
      reset_at: new Date(now + windowMs).toISOString(),
      locked_until: null
    });
    return { allowed: true, retryAfterSec: 0 };
  }

  const nextHits = (Number(existing.hits) || 0) + 1;
  await supabase
    .from('mp_rate_limits')
    .update({ hits: nextHits })
    .eq('bucket_key', bucketKey);

  if (nextHits > maxHits) {
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((existingResetAt - now) / 1000)) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

async function checkJoinLockout(ipKey) {
  const now = Date.now();
  if (!isSupabaseConfigured()) {
    const entry = memoryJoinLockouts.get(ipKey);
    if (!entry) return 0;
    if (entry.lockedUntil > now) {
      return Math.max(1, Math.ceil((entry.lockedUntil - now) / 1000));
    }
    return 0;
  }

  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('mp_rate_limits')
    .select('locked_until')
    .eq('bucket_key', `lock:${ipKey}`)
    .maybeSingle();
  const lockedUntil = data?.locked_until ? new Date(data.locked_until).getTime() : 0;
  if (lockedUntil > now) {
    return Math.max(1, Math.ceil((lockedUntil - now) / 1000));
  }
  return 0;
}

async function recordFailedJoin(ipKey) {
  const now = Date.now();
  if (!isSupabaseConfigured()) {
    let entry = memoryJoinLockouts.get(ipKey);
    if (!entry || entry.resetAt <= now) {
      entry = { failures: 0, resetAt: now + 120000, lockedUntil: 0 };
    }
    entry.failures += 1;
    if (entry.failures >= 5) {
      entry.lockedUntil = now + 60000;
      entry.failures = 0;
    }
    memoryJoinLockouts.set(ipKey, entry);
    return;
  }

  const supabase = getSupabaseAdmin();
  const bucketKey = `lock:${ipKey}`;
  const { data: existing } = await supabase
    .from('mp_rate_limits')
    .select('*')
    .eq('bucket_key', bucketKey)
    .maybeSingle();

  const resetAtMs = existing?.reset_at ? new Date(existing.reset_at).getTime() : 0;
  let failures = (!existing || resetAtMs <= now) ? 0 : (Number(existing.hits) || 0);
  let lockedUntilIso = existing?.locked_until || null;
  const nextResetIso = (!existing || resetAtMs <= now)
    ? new Date(now + 120000).toISOString()
    : existing.reset_at;

  failures += 1;
  if (failures >= 5) {
    lockedUntilIso = new Date(now + 60000).toISOString();
    failures = 0;
  }

  await supabase.from('mp_rate_limits').upsert({
    bucket_key: bucketKey,
    hits: failures,
    reset_at: nextResetIso,
    locked_until: lockedUntilIso
  });
}

async function clearJoinLockout(ipKey) {
  if (!isSupabaseConfigured()) {
    memoryJoinLockouts.delete(ipKey);
    return;
  }

  const supabase = getSupabaseAdmin();
  await supabase.from('mp_rate_limits').delete().eq('bucket_key', `lock:${ipKey}`);
}

module.exports = {
  getStorageMode,
  pruneStaleRooms,
  countWaitingRoomsForIp,
  getRoom,
  generateUniqueRoomCode,
  createRoom,
  updateRoom,
  mutateRoom,
  deleteRoom,
  consumeRateLimit,
  checkJoinLockout,
  recordFailedJoin,
  clearJoinLockout
};
