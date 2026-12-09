const { getSupabaseConfig, isSupabaseConfigured, getSupabaseAdmin } = require('./supabase');
const {
  USERNAME_MIN_LEN,
  USERNAME_MAX_LEN,
  validateUsername
} = require('../js/username-filter');

// In-memory fallback for local development when Supabase env vars are not set
const memoryByAuthId = new Map();
const memoryByLower = new Map();
const memoryProgressByUserId = new Map();
let memorySeqId = 1;

function formatUserRow(row) {
  return {
    id: row.id,
    username: row.username,
    avatarUrl: row.avatar_url || null,
    createdAt: row.created_at || null
  };
}

function wrapSupabaseError(error) {
  const msg = String(error?.message || 'Database error');
  if (
    error?.code === '42P01' ||
    error?.code === '42703' ||
    error?.code === 'PGRST205' ||
    error?.code === 'PGRST204' ||
    /players|player_progress|auth_user_id|schema cache|does not exist/i.test(msg)
  ) {
    const err = new Error('Database schema not updated yet. Run the latest Supabase migrations first.');
    err.code = 'SCHEMA_MISSING';
    err.httpStatus = 503;
    return err;
  }
  return new Error(msg);
}

function getPublicAuthConfig() {
  const { url, publishableKey } = getSupabaseConfig();
  return {
    configured: Boolean(url && publishableKey),
    supabaseUrl: url || '',
    supabasePublishableKey: publishableKey || ''
  };
}

async function verifySupabaseAccessToken(accessToken) {
  const cleanToken = String(accessToken || '').trim();
  if (!cleanToken || cleanToken.length < 16) return null;
  if (!isSupabaseConfigured()) return null;

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.auth.getUser(cleanToken);
  if (error || !data || !data.user) {
    return null;
  }

  const u = data.user;
  const meta = u.user_metadata || {};
  return {
    id: u.id,
    email: u.email || '',
    fullName: String(meta.full_name || meta.name || '').trim(),
    avatarUrl: String(meta.avatar_url || meta.picture || '').trim()
  };
}

async function checkUsernameAvailability(rawUsername) {
  const check = validateUsername(rawUsername);
  if (!check.valid) {
    return {
      valid: false,
      available: false,
      username: check.username,
      error: check.error
    };
  }

  if (!isSupabaseConfigured()) {
    const taken = memoryByLower.has(check.lower);
    return {
      valid: true,
      available: !taken,
      username: check.username,
      error: taken ? 'That username is already taken.' : ''
    };
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('players')
    .select('id')
    .eq('username_lower', check.lower)
    .maybeSingle();

  if (error) throw wrapSupabaseError(error);

  const taken = Boolean(data);
  return {
    valid: true,
    available: !taken,
    username: check.username,
    error: taken ? 'That username is already taken.' : ''
  };
}

async function getPlayerProfileByAuthUserId(authUserId) {
  if (!authUserId) return null;

  if (!isSupabaseConfigured()) {
    const record = memoryByAuthId.get(authUserId);
    if (!record) return null;
    record.last_seen_at = new Date().toISOString();
    return formatUserRow(record);
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('players')
    .select('id, username, avatar_url, created_at')
    .eq('auth_user_id', authUserId)
    .maybeSingle();

  if (error) throw wrapSupabaseError(error);
  if (!data) return null;

  await supabase
    .from('players')
    .update({ last_seen_at: new Date().toISOString() })
    .eq('id', data.id);

  return formatUserRow(data);
}

async function claimUsernameForAuthUser(authUser, rawUsername) {
  if (!authUser || !authUser.id) {
    return { unauthorized: true, error: 'Google sign-in required.' };
  }

  const check = validateUsername(rawUsername);
  if (!check.valid) {
    return { invalid: true, error: check.error };
  }

  if (!isSupabaseConfigured()) {
    const existingSelf = memoryByAuthId.get(authUser.id);
    const existingName = memoryByLower.get(check.lower);
    if (existingName && (!existingSelf || existingName.id !== existingSelf.id)) {
      return { conflict: true, error: 'That username is already taken. Try another!' };
    }
    const nowIso = new Date().toISOString();
    if (existingSelf) {
      memoryByLower.delete(existingSelf.username_lower);
      existingSelf.username = check.username;
      existingSelf.username_lower = check.lower;
      existingSelf.avatar_url = authUser.avatarUrl || existingSelf.avatar_url || null;
      existingSelf.updated_at = nowIso;
      existingSelf.last_seen_at = nowIso;
      memoryByLower.set(check.lower, existingSelf);
      return { user: formatUserRow(existingSelf) };
    }
    const record = {
      id: memorySeqId++,
      auth_user_id: authUser.id,
      username: check.username,
      username_lower: check.lower,
      avatar_url: authUser.avatarUrl || null,
      created_at: nowIso,
      updated_at: nowIso,
      last_seen_at: nowIso
    };
    memoryByLower.set(check.lower, record);
    memoryByAuthId.set(authUser.id, record);
    return { user: formatUserRow(record) };
  }

  const supabase = getSupabaseAdmin();
  const existing = await getPlayerProfileByAuthUserId(authUser.id);
  if (existing) {
    return renameAuthUser(authUser, check.username);
  }

  const { data, error } = await supabase
    .from('players')
    .insert({
      auth_user_id: authUser.id,
      username: check.username,
      avatar_url: authUser.avatarUrl || null
    })
    .select('id, username, avatar_url, created_at')
    .single();

  if (error) {
    if (error.code === '23505') {
      return { conflict: true, error: 'That username is already taken. Try another!' };
    }
    throw wrapSupabaseError(error);
  }

  return { user: formatUserRow(data) };
}

async function renameAuthUser(authUser, rawUsername) {
  if (!authUser || !authUser.id) {
    return { unauthorized: true, error: 'Google sign-in required.' };
  }

  const check = validateUsername(rawUsername);
  if (!check.valid) {
    return { invalid: true, error: check.error };
  }

  if (!isSupabaseConfigured()) {
    const record = memoryByAuthId.get(authUser.id);
    if (!record) return { notFound: true, error: 'Player profile not found.' };
    const existing = memoryByLower.get(check.lower);
    if (existing && existing.id !== record.id) {
      return { conflict: true, error: 'That username is already taken. Try another!' };
    }
    memoryByLower.delete(record.username_lower);
    record.username = check.username;
    record.username_lower = check.lower;
    record.avatar_url = authUser.avatarUrl || record.avatar_url || null;
    record.updated_at = new Date().toISOString();
    record.last_seen_at = record.updated_at;
    memoryByLower.set(check.lower, record);
    return { user: formatUserRow(record) };
  }

  const supabase = getSupabaseAdmin();
  const nowIso = new Date().toISOString();
  const { data, error } = await supabase
    .from('players')
    .update({
      username: check.username,
      avatar_url: authUser.avatarUrl || null,
      updated_at: nowIso,
      last_seen_at: nowIso
    })
    .eq('auth_user_id', authUser.id)
    .select('id, username, avatar_url, created_at')
    .maybeSingle();

  if (error) {
    if (error.code === '23505') {
      return { conflict: true, error: 'That username is already taken. Try another!' };
    }
    throw wrapSupabaseError(error);
  }
  if (!data) {
    return { notFound: true, error: 'Player profile not found.' };
  }
  return { user: formatUserRow(data) };
}

function isPlainObject(val) {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function sanitizeIdArray(arr, maxLen) {
  if (!Array.isArray(arr)) return [];
  const out = [];
  for (let i = 0; i < arr.length && out.length < maxLen; i++) {
    const item = arr[i];
    if (typeof item === 'string' || typeof item === 'number') {
      out.push(item);
    }
  }
  return out;
}

function sanitizeProgressPayload(raw) {
  if (!isPlainObject(raw)) {
    const err = new Error('Invalid progress payload.');
    err.httpStatus = 400;
    throw err;
  }

  const sanitized = {
    settings: isPlainObject(raw.settings) ? raw.settings : {},
    stats: isPlainObject(raw.stats) ? raw.stats : {},
    completedDives: isPlainObject(raw.completedDives) ? raw.completedDives : {},
    unlimitedDeck: sanitizeIdArray(raw.unlimitedDeck, 5000),
    lastPlayedIds: sanitizeIdArray(raw.lastPlayedIds, 100),
    gkStats: isPlainObject(raw.gkStats) ? raw.gkStats : {},
    gkCompletedDives: isPlainObject(raw.gkCompletedDives) ? raw.gkCompletedDives : {},
    gkUnlimitedDeck: sanitizeIdArray(raw.gkUnlimitedDeck, 5000),
    gkLastPlayedIds: sanitizeIdArray(raw.gkLastPlayedIds, 100),
    mpName: typeof raw.mpName === 'string' ? raw.mpName.trim().slice(0, 20) : '',
    updatedAt: Number.isFinite(Number(raw.updatedAt)) ? Number(raw.updatedAt) : Date.now()
  };

  if (Buffer.byteLength(JSON.stringify(sanitized), 'utf8') > 450000) {
    const err = new Error('Progress payload exceeds maximum allowed size.');
    err.httpStatus = 413;
    throw err;
  }

  return sanitized;
}

async function getPlayerProgress(authUserId) {
  if (!authUserId) return null;

  if (!isSupabaseConfigured()) {
    return memoryProgressByUserId.get(authUserId) || null;
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('player_progress')
    .select('progress, updated_at')
    .eq('user_id', authUserId)
    .maybeSingle();

  if (error) throw wrapSupabaseError(error);
  if (!data || !isPlainObject(data.progress)) return null;

  return {
    ...data.progress,
    serverUpdatedAt: data.updated_at || null
  };
}

async function savePlayerProgress(authUserId, rawProgress) {
  if (!authUserId) {
    const err = new Error('Google sign-in required.');
    err.httpStatus = 401;
    throw err;
  }

  const cleanProgress = sanitizeProgressPayload(rawProgress);
  const nowIso = new Date().toISOString();

  if (!isSupabaseConfigured()) {
    const stored = { ...cleanProgress, serverUpdatedAt: nowIso };
    memoryProgressByUserId.set(authUserId, stored);
    return stored;
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('player_progress')
    .upsert(
      {
        user_id: authUserId,
        progress: cleanProgress,
        updated_at: nowIso
      },
      { onConflict: 'user_id' }
    )
    .select('progress, updated_at')
    .single();

  if (error) throw wrapSupabaseError(error);

  return {
    ...(isPlainObject(data?.progress) ? data.progress : cleanProgress),
    serverUpdatedAt: data?.updated_at || nowIso
  };
}

module.exports = {
  USERNAME_MIN_LEN,
  USERNAME_MAX_LEN,
  validateUsername,
  getPublicAuthConfig,
  verifySupabaseAccessToken,
  checkUsernameAvailability,
  getPlayerProfileByAuthUserId,
  claimUsernameForAuthUser,
  renameAuthUser,
  getPlayerProgress,
  savePlayerProgress
};
