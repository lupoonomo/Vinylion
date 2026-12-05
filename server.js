const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const DEFAULT_PORT = 3000;
const explicitPort = process.env.PORT ? Number(process.env.PORT) : null;
const ROOT = __dirname;
const MP_ROUND_COUNT = 7;
const MP_ROOM_TTL_MS = 2 * 60 * 60 * 1000;
const MP_MAX_ROOMS = 500;
const MP_MAX_WAITING_PER_IP = 2;
const MP_MAX_SSE_PER_IP = 8;
const MP_MAX_SSE_PER_PLAYER = 4;
const MP_RATE_SECRET = crypto.randomBytes(32);

function loadVinylionEngine() {
  const ctx = vm.createContext({ isWorldTheme: () => false });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'data.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'matcher.js'), 'utf8'), ctx);
  return vm.runInContext(`({
    tiers: TIERS,
    prompts: PROMPTS,
    packs: PACKS.map(pk => ({
      id: pk.id,
      group: pk.group,
      title: pk.title,
      promptIds: Array.isArray(pk.promptIds) ? pk.promptIds.slice() : null
    })),
    evaluateAnswer,
    getAnswerPickPct
  })`, ctx);
}

const VINYLION_POOL = loadVinylionEngine();
const VALID_PROMPT_MAP = new Map(VINYLION_POOL.prompts.map(p => [p.id, p]));
const mpRooms = new Map();
const rateLimitBuckets = new Map();
const joinLockouts = new Map();
const sseIpCounts = new Map();

function shuffleCopy(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function resolveMultiplayerPack(packId) {
  if (!packId || packId === 'all') {
    return {
      packId: 'all',
      packTitle: 'Unlimited Mix (All Packs)',
      poolIds: VINYLION_POOL.prompts.map(p => p.id)
    };
  }
  const pack = VINYLION_POOL.packs.find(pk => pk.id === packId);
  if (!pack) {
    return {
      packId: 'all',
      packTitle: 'Unlimited Mix (All Packs)',
      poolIds: VINYLION_POOL.prompts.map(p => p.id)
    };
  }
  const rawIds = pack.promptIds
    ? pack.promptIds.filter(id => VALID_PROMPT_MAP.has(id))
    : VINYLION_POOL.prompts.filter(p => p.pack === pack.id).map(p => p.id);
  const poolIds = rawIds.length > 0 ? rawIds : VINYLION_POOL.prompts.map(p => p.id);
  return { packId: pack.id, packTitle: pack.title, poolIds };
}

function drawMultiplayerPromptIds(packId, count = MP_ROUND_COUNT) {
  const { packId: resolvedId, packTitle, poolIds } = resolveMultiplayerPack(packId);
  return {
    packId: resolvedId,
    packTitle,
    promptIds: shuffleCopy(poolIds).slice(0, Math.min(count, poolIds.length))
  };
}

function pruneStaleRooms() {
  const now = Date.now();
  const cutoff = now - MP_ROOM_TTL_MS;
  for (const [code, room] of mpRooms.entries()) {
    if (room.updatedAt < cutoff) {
      for (const clientSet of room.sseClients.values()) {
        for (const res of clientSet) {
          try { res.end(); } catch {}
        }
      }
      mpRooms.delete(code);
    }
  }
  for (const [key, entry] of rateLimitBuckets.entries()) {
    if (entry.resetAt <= now) rateLimitBuckets.delete(key);
  }
  for (const [key, entry] of joinLockouts.entries()) {
    if (entry.lockedUntil <= now && entry.resetAt <= now) joinLockouts.delete(key);
  }
}

function getClientIpKey(req) {
  let rawIp = req.socket?.remoteAddress || 'unknown';
  if (process.env.TRUST_PROXY === '1') {
    const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    if (fwd) rawIp = fwd;
  }
  // Hash with an ephemeral per-process secret so raw IPs are never stored or exposed
  return crypto.createHmac('sha256', MP_RATE_SECRET).update(rawIp).digest('hex').slice(0, 16);
}

function consumeRateLimit(bucketKey, maxHits, windowMs) {
  const now = Date.now();
  if (rateLimitBuckets.size > 5000) pruneStaleRooms();
  let entry = rateLimitBuckets.get(bucketKey);
  if (!entry || entry.resetAt <= now) {
    entry = { count: 1, resetAt: now + windowMs };
    rateLimitBuckets.set(bucketKey, entry);
    return { allowed: true, retryAfterSec: 0 };
  }
  entry.count += 1;
  if (entry.count > maxHits) {
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

function checkJoinLockout(ipKey) {
  const now = Date.now();
  const entry = joinLockouts.get(ipKey);
  if (!entry) return 0;
  if (entry.lockedUntil > now) {
    return Math.max(1, Math.ceil((entry.lockedUntil - now) / 1000));
  }
  return 0;
}

function recordFailedJoin(ipKey) {
  const now = Date.now();
  let entry = joinLockouts.get(ipKey);
  if (!entry || entry.resetAt <= now) {
    entry = { failures: 0, resetAt: now + 120000, lockedUntil: 0 };
  }
  entry.failures += 1;
  if (entry.failures >= 5) {
    entry.lockedUntil = now + 60000;
    entry.failures = 0;
  }
  joinLockouts.set(ipKey, entry);
}

function generateUniqueRoomCode() {
  pruneStaleRooms();
  if (mpRooms.size >= MP_MAX_ROOMS) return null;
  for (let attempt = 0; attempt < 250; attempt++) {
    const buf = crypto.randomBytes(2).readUInt16BE(0);
    const code = String(1000 + (buf % 9000));
    if (!mpRooms.has(code)) return code;
  }
  for (let n = 0; n < 10000; n++) {
    const code = String(n).padStart(4, '0');
    if (!mpRooms.has(code)) return code;
  }
  return null;
}

function sanitizePlayerName(raw, fallback) {
  const cleaned = String(raw || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 20);
  return cleaned || fallback;
}

function sumPlayerResults(results) {
  let score = 0;
  let meters = 0;
  for (const r of results) {
    if (!r) continue;
    score += Number(r.pts) || 0;
    meters += Number(r.meters) || 0;
  }
  return { score, meters };
}

function sanitizeRoomForPlayer(room, playerId) {
  const me = room.players.find(p => p.id === playerId);
  const opp = room.players.find(p => p.id !== playerId) || null;
  const rIdx = room.currentRound;
  const isFinished = room.status === 'finished';
  const myTotals = sumPlayerResults(me ? me.results : []);
  const oppTotals = sumPlayerResults(opp ? opp.results : []);

  return {
    code: room.code,
    packId: room.packId,
    packTitle: room.packTitle,
    status: room.status,
    currentRound: room.currentRound,
    totalRounds: room.promptIds.length,
    promptIds: room.status === 'waiting' ? [] : room.promptIds,
    rematchCount: room.rematchVotes.size,
    you: me ? {
      id: me.id,
      slot: me.slot,
      isHost: me.slot === 0,
      name: me.name,
      connected: me.connected,
      submittedCurrentRound: Boolean(me.results[rIdx]),
      results: me.results,
      score: myTotals.score,
      meters: myTotals.meters,
      wantsRematch: room.rematchVotes.has(me.id)
    } : null,
    opponent: opp ? {
      slot: opp.slot,
      isHost: opp.slot === 0,
      name: opp.name,
      connected: opp.connected,
      submittedCurrentRound: Boolean(opp.results[rIdx]),
      completedCount: opp.results.filter(Boolean).length,
      wantsRematch: room.rematchVotes.has(opp.id),
      ...(isFinished ? {
        results: opp.results,
        score: oppTotals.score,
        meters: oppTotals.meters
      } : {})
    } : null
  };
}

function broadcastRoom(room, excludePlayerId = null) {
  room.updatedAt = Date.now();
  for (const player of room.players) {
    if (excludePlayerId && player.id === excludePlayerId) continue;
    const clients = room.sseClients.get(player.id);
    if (!clients || clients.size === 0) continue;
    const payload = `data: ${JSON.stringify(sanitizeRoomForPlayer(room, player.id))}\n\n`;
    for (const res of clients) {
      try {
        res.write(payload);
      } catch {
        clients.delete(res);
      }
    }
  }
}

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer'
};

function getCorsHeaders(req) {
  const origin = req.headers.origin;
  if (!origin) return {};
  const host = req.headers.host;
  if (host && (origin === `http://${host}` || origin === `https://${host}`)) {
    return { 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin' };
  }
  if (process.env.ALLOWED_ORIGIN && origin === process.env.ALLOWED_ORIGIN) {
    return { 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin' };
  }
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/.test(origin) && (!host || /^(localhost|127\.0\.0\.1)(:\d{1,5})?$/.test(host))) {
    return {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin'
    };
  }
  return null;
}

function sendJson(res, req, statusCode, data, extraHeaders = {}) {
  const cors = getCorsHeaders(req) || {};
  res.writeHead(statusCode, {
    ...SECURITY_HEADERS,
    ...cors,
    ...extraHeaders,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(data));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 65536) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return reject(new Error('Invalid JSON object'));
        }
        resolve(parsed);
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function sanitizeRoundSubmission(raw, promptId) {
  const promptObj = VALID_PROMPT_MAP.get(promptId);
  const userInput = String(raw?.userInput || '').trim().slice(0, 120);
  const claimedMatched = Boolean(raw?.matched);
  const claimedCanonical = String(raw?.canonical || '').trim().slice(0, 140);
  const timedOut = Boolean(raw?.timedOut);

  let verified = null;
  if (promptObj && userInput && claimedMatched) {
    const evalRes = VINYLION_POOL.evaluateAnswer(promptObj, userInput);
    if (evalRes.exact) {
      verified = evalRes.exact;
    } else if (claimedCanonical && evalRes.suggestions.length > 0) {
      const sug = evalRes.suggestions.find(s => s.canonical === claimedCanonical);
      if (sug) verified = { canonical: sug.canonical, pts: sug.pts };
    }
  }

  const pts = verified ? verified.pts : 0;
  const tier = VINYLION_POOL.tiers[pts] || VINYLION_POOL.tiers[0];
  const canonical = verified ? verified.canonical : null;
  const pickPct = verified ? VINYLION_POOL.getAnswerPickPct(promptId, canonical, pts) : 0;

  return {
    promptId,
    prompt: promptObj ? promptObj.prompt : '',
    userInput,
    matched: Boolean(verified),
    canonical,
    pts,
    meters: tier.meters,
    pickPct,
    timedOut
  };
}

async function handleMultiplayerApi(req, res, parsedUrl) {
  const pathname = parsedUrl.pathname;
  if (pathname === '/api/mp/health') {
    const healthCors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    };
    if (req.method === 'OPTIONS') {
      res.writeHead(204, { ...SECURITY_HEADERS, ...healthCors });
      res.end();
      return;
    }
    if (req.method === 'GET') {
      res.writeHead(200, {
        ...SECURITY_HEADERS,
        ...healthCors,
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      });
      res.end(JSON.stringify({ ok: true, service: 'vinylion-mp' }));
      return;
    }
  }
  const corsHeaders = getCorsHeaders(req);
  if (req.headers.origin && corsHeaders === null) {
    res.writeHead(403, { ...SECURITY_HEADERS, 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'Cross-origin request blocked.' }));
    return;
  }
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      ...SECURITY_HEADERS,
      ...(corsHeaders || {}),
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  const ipKey = getClientIpKey(req);
  if (pathname !== '/api/mp/events') {
    const generalRate = consumeRateLimit(`gen:${ipKey}`, 60, 60000);
    if (!generalRate.allowed) {
      return sendJson(res, req, 429, { error: `Too many requests. Wait ${generalRate.retryAfterSec}s.` }, { 'Retry-After': String(generalRate.retryAfterSec) });
    }
  }

  try {
    if (req.method === 'POST' && pathname === '/api/mp/create') {
      const createRate = consumeRateLimit(`create:${ipKey}`, 5, 60000);
      if (!createRate.allowed) {
        return sendJson(res, req, 429, { error: `Too many lobbies created. Try again in ${createRate.retryAfterSec}s.` }, { 'Retry-After': String(createRate.retryAfterSec) });
      }
      pruneStaleRooms();
      let waitingForIp = 0;
      for (const r of mpRooms.values()) {
        if (r.status === 'waiting' && r.hostIpKey === ipKey) waitingForIp += 1;
      }
      if (waitingForIp >= MP_MAX_WAITING_PER_IP) {
        return sendJson(res, req, 429, { error: 'You already have active waiting lobbies open. Close one first.' });
      }

      const body = await readJsonBody(req);
      const code = generateUniqueRoomCode();
      if (!code) return sendJson(res, req, 503, { error: 'Server lobbies full. Try again shortly.' });
      const { packId, packTitle, promptIds } = drawMultiplayerPromptIds(body.packId);
      const playerId = crypto.randomBytes(16).toString('hex');
      const room = {
        code,
        hostIpKey: ipKey,
        packId,
        packTitle,
        promptIds,
        status: 'waiting',
        currentRound: 0,
        players: [{
          id: playerId,
          slot: 0,
          name: sanitizePlayerName(body.name, 'Diver 1'),
          connected: true,
          results: []
        }],
        rematchVotes: new Set(),
        sseClients: new Map(),
        updatedAt: Date.now()
      };
      mpRooms.set(code, room);
      return sendJson(res, req, 200, { playerId, room: sanitizeRoomForPlayer(room, playerId) });
    }

    if (req.method === 'POST' && pathname === '/api/mp/join') {
      const lockSec = checkJoinLockout(ipKey);
      if (lockSec > 0) {
        return sendJson(res, req, 429, { error: `Too many failed join attempts. Try again in ${lockSec}s.` }, { 'Retry-After': String(lockSec) });
      }
      const joinRate = consumeRateLimit(`join:${ipKey}`, 8, 60000);
      if (!joinRate.allowed) {
        return sendJson(res, req, 429, { error: `Too many join attempts. Wait ${joinRate.retryAfterSec}s.` }, { 'Retry-After': String(joinRate.retryAfterSec) });
      }

      const body = await readJsonBody(req);
      const code = String(body.code || '').trim();
      if (!/^\d{4}$/.test(code)) {
        recordFailedJoin(ipKey);
        return sendJson(res, req, 400, { error: 'Enter a valid 4-digit lobby code.' });
      }
      const room = mpRooms.get(code);
      if (!room) {
        recordFailedJoin(ipKey);
        return sendJson(res, req, 404, { error: 'Lobby not found. Check the 4-digit code.' });
      }
      if (room.status !== 'waiting') {
        recordFailedJoin(ipKey);
        return sendJson(res, req, 409, { error: 'This match has already started.' });
      }
      if (room.players.length >= 2) {
        recordFailedJoin(ipKey);
        return sendJson(res, req, 409, { error: 'Lobby is already full (2/2 players).' });
      }

      joinLockouts.delete(ipKey);
      const playerId = crypto.randomBytes(16).toString('hex');
      room.players.push({
        id: playerId,
        slot: 1,
        name: sanitizePlayerName(body.name, 'Diver 2'),
        connected: true,
        results: []
      });
      broadcastRoom(room);
      return sendJson(res, req, 200, { playerId, room: sanitizeRoomForPlayer(room, playerId) });
    }

    if (req.method === 'POST' && pathname === '/api/mp/rejoin') {
      const body = await readJsonBody(req);
      const code = String(body.code || '').trim();
      const playerId = String(body.playerId || '').trim();
      const room = mpRooms.get(code);
      if (!room) return sendJson(res, req, 404, { error: 'Lobby no longer exists.' });
      const player = room.players.find(p => p.id === playerId);
      if (!player) return sendJson(res, req, 404, { error: 'Player session not found.' });
      player.connected = true;
      broadcastRoom(room);
      return sendJson(res, req, 200, { playerId, room: sanitizeRoomForPlayer(room, playerId) });
    }

    if (req.method === 'POST' && pathname === '/api/mp/pack') {
      const body = await readJsonBody(req);
      const room = mpRooms.get(String(body.code || '').trim());
      if (!room) return sendJson(res, req, 404, { error: 'Lobby not found.' });
      const player = room.players.find(p => p.id === body.playerId);
      if (!player || player.slot !== 0) return sendJson(res, req, 403, { error: 'Only the host can change the pack.' });
      if (room.status !== 'waiting') return sendJson(res, req, 409, { error: 'Match already in progress.' });
      const { packId, packTitle, promptIds } = drawMultiplayerPromptIds(body.packId);
      room.packId = packId;
      room.packTitle = packTitle;
      room.promptIds = promptIds;
      broadcastRoom(room);
      return sendJson(res, req, 200, { room: sanitizeRoomForPlayer(room, player.id) });
    }

    if (req.method === 'POST' && pathname === '/api/mp/start') {
      const body = await readJsonBody(req);
      const room = mpRooms.get(String(body.code || '').trim());
      if (!room) return sendJson(res, req, 404, { error: 'Lobby not found.' });
      const player = room.players.find(p => p.id === body.playerId);
      if (!player || player.slot !== 0) return sendJson(res, req, 403, { error: 'Only the host can start the match.' });
      if (room.players.length < 2) return sendJson(res, req, 409, { error: 'Need 2 players to start.' });
      if (room.status !== 'waiting') return sendJson(res, req, 409, { error: 'Match already started.' });

      const { packId, packTitle, promptIds } = drawMultiplayerPromptIds(body.packId || room.packId);
      room.packId = packId;
      room.packTitle = packTitle;
      room.promptIds = promptIds;
      room.status = 'playing';
      room.currentRound = 0;
      room.rematchVotes.clear();
      for (const p of room.players) p.results = [];
      broadcastRoom(room);
      return sendJson(res, req, 200, { room: sanitizeRoomForPlayer(room, player.id) });
    }

    if (req.method === 'POST' && pathname === '/api/mp/submit') {
      const body = await readJsonBody(req);
      const room = mpRooms.get(String(body.code || '').trim());
      if (!room) return sendJson(res, req, 404, { error: 'Lobby not found.' });
      const player = room.players.find(p => p.id === body.playerId);
      if (!player) return sendJson(res, req, 403, { error: 'Player not in lobby.' });
      if (room.status !== 'playing') return sendJson(res, req, 409, { error: 'Match is not active.' });

      const rIdx = Number(body.roundIndex);
      if (rIdx !== room.currentRound) {
        return sendJson(res, req, 200, { room: sanitizeRoomForPlayer(room, player.id) });
      }
      if (!player.results[rIdx]) {
        player.results[rIdx] = sanitizeRoundSubmission(body.result, room.promptIds[rIdx]);
      }

      const bothDone = room.players.length === 2 &&
        Boolean(room.players[0].results[rIdx]) &&
        Boolean(room.players[1].results[rIdx]);
      if (bothDone) {
        if (rIdx + 1 < room.promptIds.length) {
          room.currentRound = rIdx + 1;
        } else {
          room.status = 'finished';
        }
      }
      broadcastRoom(room);
      return sendJson(res, req, 200, { room: sanitizeRoomForPlayer(room, player.id) });
    }

    if (req.method === 'POST' && pathname === '/api/mp/rematch') {
      const body = await readJsonBody(req);
      const room = mpRooms.get(String(body.code || '').trim());
      if (!room) return sendJson(res, req, 404, { error: 'Lobby not found.' });
      const player = room.players.find(p => p.id === body.playerId);
      if (!player) return sendJson(res, req, 403, { error: 'Player not in lobby.' });
      if (room.status !== 'finished') return sendJson(res, req, 409, { error: 'Match not finished yet.' });

      room.rematchVotes.add(player.id);
      if (room.players.length === 2 && room.players.every(p => room.rematchVotes.has(p.id))) {
        const { packId, packTitle, promptIds } = drawMultiplayerPromptIds(room.packId);
        room.packId = packId;
        room.packTitle = packTitle;
        room.promptIds = promptIds;
        room.status = 'playing';
        room.currentRound = 0;
        room.rematchVotes.clear();
        for (const p of room.players) p.results = [];
      }
      broadcastRoom(room);
      return sendJson(res, req, 200, { room: sanitizeRoomForPlayer(room, player.id) });
    }

    if (req.method === 'POST' && pathname === '/api/mp/leave') {
      const body = await readJsonBody(req);
      const code = String(body.code || '').trim();
      const room = mpRooms.get(code);
      if (!room) return sendJson(res, req, 200, { ok: true });
      const idx = room.players.findIndex(p => p.id === body.playerId);
      if (idx === -1) return sendJson(res, req, 200, { ok: true });

      const leaving = room.players[idx];
      const clients = room.sseClients.get(leaving.id);
      if (clients) {
        for (const sseRes of clients) {
          try { sseRes.end(); } catch {}
        }
        room.sseClients.delete(leaving.id);
      }

      if (room.status === 'waiting') {
        if (leaving.slot === 0 || room.players.length === 1) {
          for (const p of room.players) {
            if (p.id === leaving.id) continue;
            const oppClients = room.sseClients.get(p.id);
            if (oppClients) {
              for (const sseRes of oppClients) {
                try {
                  sseRes.write(`event: closed\ndata: ${JSON.stringify({ reason: 'Host closed the lobby.' })}\n\n`);
                  sseRes.end();
                } catch {}
              }
            }
          }
          mpRooms.delete(code);
        } else {
          room.players.splice(idx, 1);
          broadcastRoom(room);
        }
      } else {
        leaving.connected = false;
        room.rematchVotes.delete(leaving.id);
        broadcastRoom(room);
      }
      return sendJson(res, req, 200, { ok: true });
    }

    if (req.method === 'GET' && pathname === '/api/mp/state') {
      const code = String(parsedUrl.searchParams.get('code') || '').trim();
      const playerId = String(parsedUrl.searchParams.get('playerId') || '').trim();
      const room = mpRooms.get(code);
      if (!room) return sendJson(res, req, 404, { error: 'Lobby not found.' });
      const player = room.players.find(p => p.id === playerId);
      if (!player) return sendJson(res, req, 403, { error: 'Player not in lobby.' });
      return sendJson(res, req, 200, { room: sanitizeRoomForPlayer(room, playerId) });
    }

    if (req.method === 'GET' && pathname === '/api/mp/events') {
      const code = String(parsedUrl.searchParams.get('code') || '').trim();
      const playerId = String(parsedUrl.searchParams.get('playerId') || '').trim();
      const room = mpRooms.get(code);
      if (!room) return sendJson(res, req, 404, { error: 'Lobby not found.' });
      const player = room.players.find(p => p.id === playerId);
      if (!player) return sendJson(res, req, 403, { error: 'Player not in lobby.' });

      const activeSseForIp = sseIpCounts.get(ipKey) || 0;
      if (activeSseForIp >= MP_MAX_SSE_PER_IP) {
        return sendJson(res, req, 429, { error: 'Too many active multiplayer connections.' });
      }
      let set = room.sseClients.get(playerId);
      if (set && set.size >= MP_MAX_SSE_PER_PLAYER) {
        return sendJson(res, req, 429, { error: 'Too many open tabs for this player.' });
      }

      res.writeHead(200, {
        ...SECURITY_HEADERS,
        ...(corsHeaders || {}),
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive'
      });

      sseIpCounts.set(ipKey, activeSseForIp + 1);
      const wasConnected = player.connected;
      player.connected = true;
      if (!set) {
        set = new Set();
        room.sseClients.set(playerId, set);
      }
      set.add(res);

      res.write(`data: ${JSON.stringify(sanitizeRoomForPlayer(room, playerId))}\n\n`);
      if (!wasConnected) {
        broadcastRoom(room, playerId);
      }

      const keepAlive = setInterval(() => {
        try { res.write(': ping\n\n'); } catch {}
      }, 20000);

      req.on('close', () => {
        clearInterval(keepAlive);
        const curIpCount = sseIpCounts.get(ipKey) || 0;
        if (curIpCount <= 1) sseIpCounts.delete(ipKey);
        else sseIpCounts.set(ipKey, curIpCount - 1);
        set.delete(res);
        if (set.size === 0) {
          player.connected = false;
          broadcastRoom(room);
        }
      });
      return;
    }

    return sendJson(res, req, 404, { error: 'Unknown multiplayer endpoint.' });
  } catch (err) {
    return sendJson(res, req, 400, { error: err.message || 'Bad request' });
  }
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url || '/', 'http://localhost');
  if (parsedUrl.pathname.startsWith('/api/mp/')) {
    handleMultiplayerApi(req, res, parsedUrl);
    return;
  }
  const reqUrl = parsedUrl.pathname;
  let relPath;
  try {
    relPath = decodeURIComponent(reqUrl === '/' ? '/index.html' : reqUrl);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  const filePath = path.resolve(ROOT, '.' + relPath);
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    res.writeHead(403, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  const normalizedRel = relPath.replace(/\\/g, '/');
  const hasDotSegment = normalizedRel.split('/').some(seg => seg.startsWith('.'));
  const isAllowedPublicAsset = normalizedRel === '/index.html' ||
    normalizedRel === '/favicon.ico' ||
    normalizedRel.startsWith('/css/') ||
    normalizedRel.startsWith('/js/');
  if (hasDotSegment || !isAllowedPublicAsset) {
    res.writeHead(404, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      'Content-Type': contentType,
      'Cache-Control': 'no-cache'
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.on('listening', () => {
  const addr = server.address();
  const activePort = typeof addr === 'object' && addr ? addr.port : DEFAULT_PORT;
  console.log(`VINYLION running at http://localhost:${activePort}`);
});

function startServer(port) {
  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE' && !explicitPort && port < DEFAULT_PORT + 20) {
      console.log(`Port ${port} is already in use, trying ${port + 1}...`);
      startServer(port + 1);
      return;
    }
    console.error(`Failed to start server on port ${port}: ${err.message}`);
    process.exit(1);
  });

  server.listen(port);
}

startServer(explicitPort || DEFAULT_PORT);
