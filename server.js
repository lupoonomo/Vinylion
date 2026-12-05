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

function loadVinylionPromptPool() {
  const ctx = vm.createContext({ isWorldTheme: () => false });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'data.js'), 'utf8'), ctx);
  return vm.runInContext(`({
    tiers: TIERS,
    prompts: PROMPTS.map(p => ({ id: p.id, pack: p.pack, prompt: p.prompt })),
    packs: PACKS.map(pk => ({
      id: pk.id,
      group: pk.group,
      title: pk.title,
      promptIds: Array.isArray(pk.promptIds) ? pk.promptIds.slice() : null
    }))
  })`, ctx);
}

const VINYLION_POOL = loadVinylionPromptPool();
const VALID_PROMPT_MAP = new Map(VINYLION_POOL.prompts.map(p => [p.id, p]));
const mpRooms = new Map();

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
  const cutoff = Date.now() - MP_ROOM_TTL_MS;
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
}

function generateUniqueRoomCode() {
  pruneStaleRooms();
  for (let attempt = 0; attempt < 200; attempt++) {
    const code = String(Math.floor(1000 + Math.random() * 9000));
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
    rematchVotes: Array.from(room.rematchVotes),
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

const MP_CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    ...MP_CORS_HEADERS,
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
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function sanitizeRoundSubmission(raw, promptId) {
  const allowedPts = new Set([0, 10, 15, 30, 60, 85, 100]);
  const pts = allowedPts.has(Number(raw?.pts)) ? Number(raw.pts) : 0;
  const tier = VINYLION_POOL.tiers[pts] || VINYLION_POOL.tiers[0];
  const promptMeta = VALID_PROMPT_MAP.get(promptId);
  return {
    promptId,
    prompt: promptMeta ? promptMeta.prompt : String(raw?.prompt || ''),
    userInput: String(raw?.userInput || '').slice(0, 120),
    matched: Boolean(raw?.matched) && pts > 0,
    canonical: raw?.matched && pts > 0 ? String(raw?.canonical || '').slice(0, 140) : null,
    pts,
    meters: tier.meters,
    pickPct: pts > 0 ? Number(raw?.pickPct) || 0 : 0,
    timedOut: Boolean(raw?.timedOut)
  };
}

async function handleMultiplayerApi(req, res, parsedUrl) {
  const pathname = parsedUrl.pathname;
  if (req.method === 'OPTIONS') {
    res.writeHead(204, MP_CORS_HEADERS);
    res.end();
    return;
  }
  if (req.method === 'GET' && pathname === '/api/mp/health') {
    return sendJson(res, 200, { ok: true, service: 'vinylion-mp' });
  }
  try {
    if (req.method === 'POST' && pathname === '/api/mp/create') {
      const body = await readJsonBody(req);
      const code = generateUniqueRoomCode();
      if (!code) return sendJson(res, 503, { error: 'No lobby codes available' });
      const { packId, packTitle, promptIds } = drawMultiplayerPromptIds(body.packId);
      const playerId = crypto.randomBytes(12).toString('hex');
      const room = {
        code,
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
      return sendJson(res, 200, { playerId, room: sanitizeRoomForPlayer(room, playerId) });
    }

    if (req.method === 'POST' && pathname === '/api/mp/join') {
      const body = await readJsonBody(req);
      const code = String(body.code || '').trim();
      if (!/^\d{4}$/.test(code)) return sendJson(res, 400, { error: 'Enter a valid 4-digit lobby code.' });
      const room = mpRooms.get(code);
      if (!room) return sendJson(res, 404, { error: 'Lobby not found. Check the 4-digit code.' });
      if (room.status !== 'waiting') return sendJson(res, 409, { error: 'This match has already started.' });
      if (room.players.length >= 2) return sendJson(res, 409, { error: 'Lobby is already full (2/2 players).' });

      const playerId = crypto.randomBytes(12).toString('hex');
      room.players.push({
        id: playerId,
        slot: 1,
        name: sanitizePlayerName(body.name, 'Diver 2'),
        connected: true,
        results: []
      });
      broadcastRoom(room);
      return sendJson(res, 200, { playerId, room: sanitizeRoomForPlayer(room, playerId) });
    }

    if (req.method === 'POST' && pathname === '/api/mp/rejoin') {
      const body = await readJsonBody(req);
      const code = String(body.code || '').trim();
      const playerId = String(body.playerId || '').trim();
      const room = mpRooms.get(code);
      if (!room) return sendJson(res, 404, { error: 'Lobby no longer exists.' });
      const player = room.players.find(p => p.id === playerId);
      if (!player) return sendJson(res, 404, { error: 'Player session not found.' });
      player.connected = true;
      broadcastRoom(room);
      return sendJson(res, 200, { playerId, room: sanitizeRoomForPlayer(room, playerId) });
    }

    if (req.method === 'POST' && pathname === '/api/mp/pack') {
      const body = await readJsonBody(req);
      const room = mpRooms.get(String(body.code || '').trim());
      if (!room) return sendJson(res, 404, { error: 'Lobby not found.' });
      const player = room.players.find(p => p.id === body.playerId);
      if (!player || player.slot !== 0) return sendJson(res, 403, { error: 'Only the host can change the pack.' });
      if (room.status !== 'waiting') return sendJson(res, 409, { error: 'Match already in progress.' });
      const { packId, packTitle, promptIds } = drawMultiplayerPromptIds(body.packId);
      room.packId = packId;
      room.packTitle = packTitle;
      room.promptIds = promptIds;
      broadcastRoom(room);
      return sendJson(res, 200, { room: sanitizeRoomForPlayer(room, player.id) });
    }

    if (req.method === 'POST' && pathname === '/api/mp/start') {
      const body = await readJsonBody(req);
      const room = mpRooms.get(String(body.code || '').trim());
      if (!room) return sendJson(res, 404, { error: 'Lobby not found.' });
      const player = room.players.find(p => p.id === body.playerId);
      if (!player || player.slot !== 0) return sendJson(res, 403, { error: 'Only the host can start the match.' });
      if (room.players.length < 2) return sendJson(res, 409, { error: 'Need 2 players to start.' });
      if (room.status !== 'waiting') return sendJson(res, 409, { error: 'Match already started.' });

      const { packId, packTitle, promptIds } = drawMultiplayerPromptIds(body.packId || room.packId);
      room.packId = packId;
      room.packTitle = packTitle;
      room.promptIds = promptIds;
      room.status = 'playing';
      room.currentRound = 0;
      room.rematchVotes.clear();
      for (const p of room.players) p.results = [];
      broadcastRoom(room);
      return sendJson(res, 200, { room: sanitizeRoomForPlayer(room, player.id) });
    }

    if (req.method === 'POST' && pathname === '/api/mp/submit') {
      const body = await readJsonBody(req);
      const room = mpRooms.get(String(body.code || '').trim());
      if (!room) return sendJson(res, 404, { error: 'Lobby not found.' });
      const player = room.players.find(p => p.id === body.playerId);
      if (!player) return sendJson(res, 403, { error: 'Player not in lobby.' });
      if (room.status !== 'playing') return sendJson(res, 409, { error: 'Match is not active.' });

      const rIdx = Number(body.roundIndex);
      if (rIdx !== room.currentRound) {
        return sendJson(res, 200, { room: sanitizeRoomForPlayer(room, player.id) });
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
      return sendJson(res, 200, { room: sanitizeRoomForPlayer(room, player.id) });
    }

    if (req.method === 'POST' && pathname === '/api/mp/rematch') {
      const body = await readJsonBody(req);
      const room = mpRooms.get(String(body.code || '').trim());
      if (!room) return sendJson(res, 404, { error: 'Lobby not found.' });
      const player = room.players.find(p => p.id === body.playerId);
      if (!player) return sendJson(res, 403, { error: 'Player not in lobby.' });
      if (room.status !== 'finished') return sendJson(res, 409, { error: 'Match not finished yet.' });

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
      return sendJson(res, 200, { room: sanitizeRoomForPlayer(room, player.id) });
    }

    if (req.method === 'POST' && pathname === '/api/mp/leave') {
      const body = await readJsonBody(req);
      const code = String(body.code || '').trim();
      const room = mpRooms.get(code);
      if (!room) return sendJson(res, 200, { ok: true });
      const idx = room.players.findIndex(p => p.id === body.playerId);
      if (idx === -1) return sendJson(res, 200, { ok: true });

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
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === 'GET' && pathname === '/api/mp/state') {
      const code = String(parsedUrl.searchParams.get('code') || '').trim();
      const playerId = String(parsedUrl.searchParams.get('playerId') || '').trim();
      const room = mpRooms.get(code);
      if (!room) return sendJson(res, 404, { error: 'Lobby not found.' });
      const player = room.players.find(p => p.id === playerId);
      if (!player) return sendJson(res, 403, { error: 'Player not in lobby.' });
      return sendJson(res, 200, { room: sanitizeRoomForPlayer(room, playerId) });
    }

    if (req.method === 'GET' && pathname === '/api/mp/events') {
      const code = String(parsedUrl.searchParams.get('code') || '').trim();
      const playerId = String(parsedUrl.searchParams.get('playerId') || '').trim();
      const room = mpRooms.get(code);
      if (!room) return sendJson(res, 404, { error: 'Lobby not found.' });
      const player = room.players.find(p => p.id === playerId);
      if (!player) return sendJson(res, 403, { error: 'Player not in lobby.' });

      res.writeHead(200, {
        ...MP_CORS_HEADERS,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive'
      });

      const wasConnected = player.connected;
      player.connected = true;
      let set = room.sseClients.get(playerId);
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
        set.delete(res);
        if (set.size === 0) {
          player.connected = false;
          broadcastRoom(room);
        }
      });
      return;
    }

    return sendJson(res, 404, { error: 'Unknown multiplayer endpoint.' });
  } catch (err) {
    return sendJson(res, 400, { error: err.message || 'Bad request' });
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
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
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
    res.writeHead(200, { 'Content-Type': contentType });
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
