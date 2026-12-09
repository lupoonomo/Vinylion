const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const MP_ROUND_COUNT = 7;
const MP_ROOM_TTL_MS = 2 * 60 * 60 * 1000;
const MP_MAX_ROOMS = 500;
const MP_MAX_WAITING_PER_IP = 2;
const MP_MAX_SSE_PER_IP = 8;
const MP_MAX_SSE_PER_PLAYER = 4;
const MP_RATE_SECRET = process.env.MP_RATE_SECRET || crypto.randomBytes(32);

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer'
};

function loadThemeEngine(worldTheme) {
  const ctx = vm.createContext({ isWorldTheme: () => worldTheme });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'data.js'), 'utf8'), ctx);
  if (worldTheme) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'gk_data.js'), 'utf8'), ctx);
  }
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'matcher.js'), 'utf8'), ctx);
  return vm.runInContext(
    worldTheme
      ? `({
          tiers: GK_TIERS,
          prompts: GK_PROMPTS,
          packs: GK_PACKS.map(pk => ({
            id: pk.id,
            group: pk.group,
            title: pk.title,
            promptIds: Array.isArray(pk.promptIds) ? pk.promptIds.slice() : null
          })),
          evaluateAnswer,
          getAnswerPickPct
        })`
      : `({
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
        })`,
    ctx
  );
}

let vinylionCache = null;
let atlassionCache = null;

function isWorldPackOrPrompt(id) {
  return String(id || '').startsWith('gk-');
}

function inferRoomTheme(room) {
  if (!room) return 'music';
  if (isWorldPackOrPrompt(room.packId)) return 'world';
  if (Array.isArray(room.promptIds) && room.promptIds.some(isWorldPackOrPrompt)) return 'world';
  return 'music';
}

function getPoolForTheme(theme) {
  if (theme === 'world') {
    if (!atlassionCache) {
      const pool = loadThemeEngine(true);
      atlassionCache = { pool, promptMap: new Map(pool.prompts.map(p => [p.id, p])) };
    }
    return atlassionCache;
  }
  if (!vinylionCache) {
    const pool = loadThemeEngine(false);
    vinylionCache = { pool, promptMap: new Map(pool.prompts.map(p => [p.id, p])) };
  }
  return vinylionCache;
}

function shuffleCopy(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function resolveMultiplayerPack(packId) {
  const world = isWorldPackOrPrompt(packId);
  const { pool, promptMap } = getPoolForTheme(world ? 'world' : 'music');
  const allId = world ? 'gk-all' : 'all';
  const allTitle = world ? 'Unlimited Mix (All Atlasion Subjects)' : 'Unlimited Mix (All Packs)';

  if (!packId || packId === 'all' || packId === 'gk-all') {
    return {
      packId: allId,
      packTitle: allTitle,
      poolIds: pool.prompts.map(p => p.id)
    };
  }
  const pack = pool.packs.find(pk => pk.id === packId);
  if (!pack) {
    return {
      packId: allId,
      packTitle: allTitle,
      poolIds: pool.prompts.map(p => p.id)
    };
  }
  const rawIds = pack.promptIds
    ? pack.promptIds.filter(id => promptMap.has(id))
    : pool.prompts.filter(p => p.pack === pack.id).map(p => p.id);
  const poolIds = rawIds.length > 0 ? rawIds : pool.prompts.map(p => p.id);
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

function getClientIpKey(req) {
  let rawIp = req.socket?.remoteAddress || 'unknown';
  if (process.env.TRUST_PROXY === '1' || process.env.VERCEL === '1') {
    const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    const realIp = String(req.headers['x-real-ip'] || '').trim();
    if (fwd) rawIp = fwd;
    else if (realIp) rawIp = realIp;
  }
  return crypto.createHmac('sha256', MP_RATE_SECRET).update(rawIp).digest('hex').slice(0, 16);
}

function sanitizePlayerName(raw, fallback) {
  const cleaned = String(raw || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 20);
  return cleaned || fallback;
}

function getDefaultPlayerName(roomOrTheme, slot = 0) {
  const theme = typeof roomOrTheme === 'string' ? roomOrTheme : inferRoomTheme(roomOrTheme);
  const num = Number(slot) === 1 ? 2 : 1;
  return theme === 'world' ? `Pilot ${num}` : `Diver ${num}`;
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
  const votes = Array.isArray(room.rematchVotes) ? room.rematchVotes : Array.from(room.rematchVotes || []);

  return {
    code: room.code,
    theme: inferRoomTheme(room),
    packId: room.packId,
    packTitle: room.packTitle,
    status: room.status,
    currentRound: room.currentRound,
    totalRounds: room.promptIds.length,
    promptIds: room.status === 'waiting' ? [] : room.promptIds,
    rematchCount: votes.length,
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
      wantsRematch: votes.includes(me.id)
    } : null,
    opponent: opp ? {
      slot: opp.slot,
      isHost: opp.slot === 0,
      name: opp.name,
      connected: opp.connected,
      submittedCurrentRound: Boolean(opp.results[rIdx]),
      completedCount: opp.results.filter(Boolean).length,
      wantsRematch: votes.includes(opp.id),
      ...(isFinished ? {
        results: opp.results,
        score: oppTotals.score,
        meters: oppTotals.meters
      } : {})
    } : null
  };
}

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
  if (req.body !== undefined) {
    if (req.body === null || req.body === '') return Promise.resolve({});
    if (typeof req.body === 'object' && !Array.isArray(req.body)) {
      return Promise.resolve(req.body);
    }
    if (typeof req.body === 'string') {
      try {
        const parsed = JSON.parse(req.body);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return Promise.reject(new Error('Invalid JSON object'));
        }
        return Promise.resolve(parsed);
      } catch {
        return Promise.reject(new Error('Invalid JSON'));
      }
    }
    return Promise.reject(new Error('Invalid JSON object'));
  }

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
  const { pool, promptMap } = getPoolForTheme(isWorldPackOrPrompt(promptId) ? 'world' : 'music');
  const promptObj = promptMap.get(promptId);
  const userInput = String(raw?.userInput || '').trim().slice(0, 120);
  const claimedMatched = Boolean(raw?.matched);
  const claimedCanonical = String(raw?.canonical || '').trim().slice(0, 140);
  const timedOut = Boolean(raw?.timedOut);

  let verified = null;
  if (promptObj && userInput && claimedMatched) {
    const evalRes = pool.evaluateAnswer(promptObj, userInput);
    if (evalRes.exact) {
      verified = evalRes.exact;
    } else if (claimedCanonical && evalRes.suggestions.length > 0) {
      const sug = evalRes.suggestions.find(s => s.canonical === claimedCanonical);
      if (sug) verified = { canonical: sug.canonical, pts: sug.pts };
    }
  }

  const pts = verified ? verified.pts : 0;
  const tier = pool.tiers[pts] || pool.tiers[0];
  const canonical = verified ? verified.canonical : null;
  const pickPct = verified ? pool.getAnswerPickPct(promptId, canonical, pts) : 0;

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

module.exports = {
  ROOT,
  MP_ROUND_COUNT,
  MP_ROOM_TTL_MS,
  MP_MAX_ROOMS,
  MP_MAX_WAITING_PER_IP,
  MP_MAX_SSE_PER_IP,
  MP_MAX_SSE_PER_PLAYER,
  SECURITY_HEADERS,
  drawMultiplayerPromptIds,
  getClientIpKey,
  getDefaultPlayerName,
  inferRoomTheme,
  sanitizePlayerName,
  sanitizeRoomForPlayer,
  getCorsHeaders,
  sendJson,
  readJsonBody,
  sanitizeRoundSubmission
};
