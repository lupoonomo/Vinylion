const crypto = require('crypto');
const {
  MP_MAX_WAITING_PER_IP,
  SECURITY_HEADERS,
  drawMultiplayerPromptIds,
  getClientIpKey,
  getDefaultPlayerName,
  sanitizePlayerName,
  sanitizeRoomForPlayer,
  getCorsHeaders,
  sendJson,
  readJsonBody,
  sanitizeRoundSubmission
} = require('./mp-engine');
const store = require('./mp-store');

async function loadRoomAndPlayer(res, req, code, playerId, { hostOnly = false, hostError = 'Only the host can do that.' } = {}) {
  const room = await store.getRoom(String(code || '').trim());
  if (!room) {
    sendJson(res, req, 404, { error: 'Lobby not found.' });
    return null;
  }
  const player = room.players.find(p => p.id === playerId);
  if (!player) {
    sendJson(res, req, 403, { error: 'Player not in lobby.' });
    return null;
  }
  if (hostOnly && player.slot !== 0) {
    sendJson(res, req, 403, { error: hostError });
    return null;
  }
  return { room, player };
}

function startMatchOnRoom(room, packId) {
  const next = drawMultiplayerPromptIds(packId);
  room.packId = next.packId;
  room.packTitle = next.packTitle;
  room.promptIds = next.promptIds;
  room.status = 'playing';
  room.currentRound = 0;
  room.rematchVotes = [];
  for (const p of room.players) p.results = [];
}

async function commitAndBroadcastRoom(res, req, room, playerId, sseManager, extra = {}) {
  const updated = await store.updateRoom(room);
  if (sseManager) sseManager.broadcastRoom(updated);
  return sendJson(res, req, 200, { ...extra, room: sanitizeRoomForPlayer(updated, playerId) });
}

async function mutateAndRespondRoom(res, req, code, playerId, sseManager, mutatorFn, options = {}) {
  const result = await store.mutateRoom(code, (room) => {
    const player = room.players.find(p => p.id === playerId);
    if (!player) return { abort: true, httpStatus: 403, error: 'Player not in lobby.' };
    if (options.hostOnly && player.slot !== 0) {
      return { abort: true, httpStatus: 403, error: options.hostError || 'Only the host can do that.' };
    }
    return mutatorFn(room, player);
  });

  if (result.status === 'not_found') {
    return sendJson(res, req, 404, { error: 'Lobby not found.' });
  }
  if (result.status === 'aborted') {
    return sendJson(res, req, result.httpStatus || 400, { error: result.error || 'Request rejected.' });
  }
  if (sseManager && !result.noWrite) {
    sseManager.broadcastRoom(result.room);
  }
  return sendJson(res, req, 200, { room: sanitizeRoomForPlayer(result.room, playerId) });
}

async function handleMultiplayerApi(req, res, parsedUrl, options = {}) {
  const pathname = parsedUrl.pathname;
  const sseManager = options.sseManager || null;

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
      res.end(JSON.stringify({
        ok: true,
        service: 'vinylion-mp',
        storage: store.getStorageMode(),
        sse: Boolean(sseManager)
      }));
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
    const generalRate = await store.consumeRateLimit(`gen:${ipKey}`, 60, 60000);
    if (!generalRate.allowed) {
      return sendJson(
        res,
        req,
        429,
        { error: `Too many requests. Wait ${generalRate.retryAfterSec}s.` },
        { 'Retry-After': String(generalRate.retryAfterSec) }
      );
    }
  }

  try {
    if (req.method === 'POST' && pathname === '/api/mp/create') {
      const createRate = await store.consumeRateLimit(`create:${ipKey}`, 5, 60000);
      if (!createRate.allowed) {
        return sendJson(
          res,
          req,
          429,
          { error: `Too many lobbies created. Try again in ${createRate.retryAfterSec}s.` },
          { 'Retry-After': String(createRate.retryAfterSec) }
        );
      }

      const expiredCodes = await store.pruneStaleRooms();
      if (sseManager && expiredCodes.length > 0) {
        for (const c of expiredCodes) sseManager.closeRoom(c);
      }

      const waitingForIp = await store.countWaitingRoomsForIp(ipKey);
      if (waitingForIp >= MP_MAX_WAITING_PER_IP) {
        return sendJson(res, req, 429, { error: 'You already have active waiting lobbies open. Close one first.' });
      }

      const body = await readJsonBody(req);
      const code = await store.generateUniqueRoomCode();
      if (!code) return sendJson(res, req, 503, { error: 'Server lobbies full. Try again shortly.' });

      const { packId, packTitle, promptIds } = drawMultiplayerPromptIds(body.packId);
      const playerId = crypto.randomBytes(16).toString('hex');
      const room = await store.createRoom({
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
          name: sanitizePlayerName(body.name, getDefaultPlayerName({ packId, promptIds }, 0)),
          connected: true,
          results: []
        }],
        rematchVotes: [],
        updatedAt: Date.now()
      });

      return sendJson(res, req, 200, { playerId, room: sanitizeRoomForPlayer(room, playerId) });
    }

    if (req.method === 'POST' && pathname === '/api/mp/join') {
      const lockSec = await store.checkJoinLockout(ipKey);
      if (lockSec > 0) {
        return sendJson(
          res,
          req,
          429,
          { error: `Too many failed join attempts. Try again in ${lockSec}s.` },
          { 'Retry-After': String(lockSec) }
        );
      }
      const joinRate = await store.consumeRateLimit(`join:${ipKey}`, 8, 60000);
      if (!joinRate.allowed) {
        return sendJson(
          res,
          req,
          429,
          { error: `Too many join attempts. Wait ${joinRate.retryAfterSec}s.` },
          { 'Retry-After': String(joinRate.retryAfterSec) }
        );
      }

      const body = await readJsonBody(req);
      const code = String(body.code || '').trim();
      if (!/^\d{4}$/.test(code)) {
        await store.recordFailedJoin(ipKey);
        return sendJson(res, req, 400, { error: 'Enter a valid 4-digit lobby code.' });
      }

      const room = await store.getRoom(code);
      if (!room) {
        await store.recordFailedJoin(ipKey);
        return sendJson(res, req, 404, { error: 'Lobby not found. Check the 4-digit code.' });
      }
      if (room.status !== 'waiting') {
        await store.recordFailedJoin(ipKey);
        return sendJson(res, req, 409, { error: 'This match has already started.' });
      }
      if (room.players.length >= 2) {
        await store.recordFailedJoin(ipKey);
        return sendJson(res, req, 409, { error: 'Lobby is already full (2/2 players).' });
      }

      await store.clearJoinLockout(ipKey);
      const playerId = crypto.randomBytes(16).toString('hex');
      room.players.push({
        id: playerId,
        slot: 1,
        name: sanitizePlayerName(body.name, getDefaultPlayerName(room, 1)),
        connected: true,
        results: []
      });
      const updated = await store.updateRoom(room);
      if (sseManager) sseManager.broadcastRoom(updated);
      return sendJson(res, req, 200, { playerId, room: sanitizeRoomForPlayer(updated, playerId) });
    }

    if (req.method === 'POST' && pathname === '/api/mp/rejoin') {
      const body = await readJsonBody(req);
      const code = String(body.code || '').trim();
      const playerId = String(body.playerId || '').trim();
      const room = await store.getRoom(code);
      if (!room) return sendJson(res, req, 404, { error: 'Lobby no longer exists.' });
      const player = room.players.find(p => p.id === playerId);
      if (!player) return sendJson(res, req, 404, { error: 'Player session not found.' });

      player.connected = true;
      return commitAndBroadcastRoom(res, req, room, playerId, sseManager, { playerId });
    }

    if (req.method === 'POST' && pathname === '/api/mp/pack') {
      const body = await readJsonBody(req);
      return mutateAndRespondRoom(res, req, body.code, body.playerId, sseManager, (room) => {
        if (room.status !== 'waiting') return { abort: true, httpStatus: 409, error: 'Match already in progress.' };
        const { packId, packTitle, promptIds } = drawMultiplayerPromptIds(body.packId);
        room.packId = packId;
        room.packTitle = packTitle;
        room.promptIds = promptIds;
      }, { hostOnly: true, hostError: 'Only the host can change the pack.' });
    }

    if (req.method === 'POST' && pathname === '/api/mp/start') {
      const body = await readJsonBody(req);
      return mutateAndRespondRoom(res, req, body.code, body.playerId, sseManager, (room) => {
        if (room.players.length < 2) return { abort: true, httpStatus: 409, error: 'Need 2 players to start.' };
        if (room.status !== 'waiting') return { abort: true, httpStatus: 409, error: 'Match already started.' };
        startMatchOnRoom(room, body.packId || room.packId);
      }, { hostOnly: true, hostError: 'Only the host can start the match.' });
    }

    if (req.method === 'POST' && pathname === '/api/mp/submit') {
      const body = await readJsonBody(req);
      const rIdx = Number(body.roundIndex);
      return mutateAndRespondRoom(res, req, body.code, body.playerId, sseManager, (room, player) => {
        if (room.status !== 'playing') return { abort: true, httpStatus: 409, error: 'Match is not active.' };
        if (!Number.isInteger(rIdx) || rIdx !== room.currentRound) {
          return { noWrite: true };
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
      });
    }

    if (req.method === 'POST' && pathname === '/api/mp/rematch') {
      const body = await readJsonBody(req);
      return mutateAndRespondRoom(res, req, body.code, body.playerId, sseManager, (room, player) => {
        if (room.status !== 'finished') return { abort: true, httpStatus: 409, error: 'Match not finished yet.' };
        const votes = new Set(Array.isArray(room.rematchVotes) ? room.rematchVotes : []);
        votes.add(player.id);
        room.rematchVotes = Array.from(votes);

        if (room.players.length === 2 && room.players.every(p => votes.has(p.id))) {
          startMatchOnRoom(room, room.packId);
        }
      });
    }

    if (req.method === 'POST' && pathname === '/api/mp/leave') {
      const body = await readJsonBody(req);
      const code = String(body.code || '').trim();
      const room = await store.getRoom(code);
      if (!room) return sendJson(res, req, 200, { ok: true });
      const idx = room.players.findIndex(p => p.id === body.playerId);
      if (idx === -1) return sendJson(res, req, 200, { ok: true });

      const leaving = room.players[idx];
      if (sseManager) sseManager.disconnectPlayer(code, leaving.id);

      if (room.status === 'waiting' && (leaving.slot === 0 || room.players.length === 1)) {
        if (sseManager) sseManager.notifyRoomClosed(room, leaving.id, 'Host closed the lobby.');
        await store.deleteRoom(code);
      } else {
        const resMut = await store.mutateRoom(code, (freshRoom) => {
          const pIdx = freshRoom.players.findIndex(p => p.id === body.playerId);
          if (pIdx === -1) return { noWrite: true };
          if (freshRoom.status === 'waiting') {
            freshRoom.players.splice(pIdx, 1);
          } else {
            freshRoom.players[pIdx].connected = false;
            freshRoom.rematchVotes = (freshRoom.rematchVotes || []).filter(id => id !== body.playerId);
          }
        });
        if (resMut.status === 'ok' && !resMut.noWrite && sseManager) {
          sseManager.broadcastRoom(resMut.room);
        }
      }
      return sendJson(res, req, 200, { ok: true });
    }

    if (req.method === 'GET' && pathname === '/api/mp/state') {
      const code = parsedUrl.searchParams.get('code');
      const playerId = String(parsedUrl.searchParams.get('playerId') || '').trim();
      const ctx = await loadRoomAndPlayer(res, req, code, playerId);
      if (!ctx) return;
      return sendJson(res, req, 200, { room: sanitizeRoomForPlayer(ctx.room, playerId) });
    }

    if (req.method === 'GET' && pathname === '/api/mp/events') {
      if (!sseManager) {
        return sendJson(res, req, 501, {
          error: 'SSE is disabled in serverless mode; poll /api/mp/state instead.'
        });
      }
      const code = parsedUrl.searchParams.get('code');
      const playerId = String(parsedUrl.searchParams.get('playerId') || '').trim();
      const ctx = await loadRoomAndPlayer(res, req, code, playerId);
      if (!ctx) return;

      await sseManager.attachClient({
        req,
        res,
        ipKey,
        room: ctx.room,
        player: ctx.player,
        corsHeaders,
        onPresenceChange: async (updatedRoom) => {
          await store.mutateRoom(updatedRoom.code, (freshRoom) => {
            for (const p of freshRoom.players) {
              const match = updatedRoom.players.find(up => up.id === p.id);
              if (match) p.connected = match.connected;
            }
          });
        }
      });
      return;
    }

    return sendJson(res, req, 404, { error: 'Unknown multiplayer endpoint.' });
  } catch (err) {
    return sendJson(res, req, 400, { error: err.message || 'Bad request' });
  }
}

module.exports = {
  handleMultiplayerApi
};
