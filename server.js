const http = require('http');
const fs = require('fs');
const path = require('path');

const DEFAULT_PORT = 3000;
const explicitPort = process.env.PORT ? Number(process.env.PORT) : null;
const ROOT = __dirname;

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
  const reqUrl = (req.url || '/').split('?')[0];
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
