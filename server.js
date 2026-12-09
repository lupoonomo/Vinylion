const http = require('http');
const fs = require('fs');
const path = require('path');

require('dotenv').config({ quiet: true });

const {
  ROOT,
  MP_MAX_SSE_PER_IP,
  MP_MAX_SSE_PER_PLAYER,
  SECURITY_HEADERS,
  sanitizeRoomForPlayer,
  sendJson
} = require('./lib/mp-engine');
const { getStorageMode } = require('./lib/mp-store');
const { handleMultiplayerApi } = require('./lib/mp-router');
const { handleUserApi } = require('./lib/user-router');

const DEFAULT_PORT = 3000;
const explicitPort = process.env.PORT ? Number(process.env.PORT) : null;

const sseIpCounts = new Map();
const roomSseClients = new Map(); // code -> Map<playerId, Set<res>>

function getRoomClientMap(code) {
  let map = roomSseClients.get(code);
  if (!map) {
    map = new Map();
    roomSseClients.set(code, map);
  }
  return map;
}

const sseManager = {
  broadcastRoom(room, excludePlayerId = null) {
    const clientMap = roomSseClients.get(room.code);
    if (!clientMap) return;
    for (const player of room.players) {
      if (excludePlayerId && player.id === excludePlayerId) continue;
      const clients = clientMap.get(player.id);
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
  },
  disconnectPlayer(code, playerId) {
    const clientMap = roomSseClients.get(code);
    if (!clientMap) return;
    const clients = clientMap.get(playerId);
    if (clients) {
      for (const sseRes of clients) {
        try { sseRes.end(); } catch {}
      }
      clientMap.delete(playerId);
    }
  },
  notifyRoomClosed(room, excludePlayerId, reason) {
    const clientMap = roomSseClients.get(room.code);
    if (!clientMap) return;
    for (const p of room.players) {
      if (p.id === excludePlayerId) continue;
      const oppClients = clientMap.get(p.id);
      if (oppClients) {
        for (const sseRes of oppClients) {
          try {
            sseRes.write(`event: closed\ndata: ${JSON.stringify({ reason })}\n\n`);
            sseRes.end();
          } catch {}
        }
      }
    }
    roomSseClients.delete(room.code);
  },
  closeRoom(code) {
    const clientMap = roomSseClients.get(code);
    if (!clientMap) return;
    for (const clientSet of clientMap.values()) {
      for (const res of clientSet) {
        try { res.end(); } catch {}
      }
    }
    roomSseClients.delete(code);
  },
  async attachClient({ req, res, ipKey, room, player, corsHeaders, onPresenceChange }) {
    const activeSseForIp = sseIpCounts.get(ipKey) || 0;
    if (activeSseForIp >= MP_MAX_SSE_PER_IP) {
      return sendJson(res, req, 429, { error: 'Too many active multiplayer connections.' });
    }
    const clientMap = getRoomClientMap(room.code);
    let set = clientMap.get(player.id);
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
      clientMap.set(player.id, set);
    }
    set.add(res);

    res.write(`data: ${JSON.stringify(sanitizeRoomForPlayer(room, player.id))}\n\n`);
    if (!wasConnected) {
      if (onPresenceChange) await onPresenceChange(room);
      sseManager.broadcastRoom(room, player.id);
    }

    const keepAlive = setInterval(() => {
      try { res.write(': ping\n\n'); } catch {}
    }, 20000);

    req.on('close', async () => {
      clearInterval(keepAlive);
      const curIpCount = sseIpCounts.get(ipKey) || 0;
      if (curIpCount <= 1) sseIpCounts.delete(ipKey);
      else sseIpCounts.set(ipKey, curIpCount - 1);
      set.delete(res);
      if (set.size === 0) {
        player.connected = false;
        if (onPresenceChange) {
          try { await onPresenceChange(room); } catch {}
        }
        sseManager.broadcastRoom(room);
      }
    });
  }
};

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
    handleMultiplayerApi(req, res, parsedUrl, { sseManager });
    return;
  }
  if (parsedUrl.pathname.startsWith('/api/user/')) {
    handleUserApi(req, res, parsedUrl);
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
    normalizedRel.startsWith('/assets/') ||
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
  console.log(`VINYLION running at http://localhost:${activePort} (storage: ${getStorageMode()})`);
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
