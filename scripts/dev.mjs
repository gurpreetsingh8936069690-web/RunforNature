import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

const dirArg = process.argv.find((arg) => arg.startsWith('--dir='));
const serveRoot = dirArg
  ? path.resolve(projectRoot, dirArg.slice('--dir='.length))
  : projectRoot;

if (!fs.existsSync(serveRoot)) {
  console.error(`Directory not found: ${serveRoot}. Run "npm run build" first if previewing dist.`);
  process.exit(1);
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const relativePath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const filePath = path.resolve(serveRoot, relativePath);

  if (!filePath.startsWith(serveRoot) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 Not Found');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'Cache-Control': 'no-store',
  });
  fs.createReadStream(filePath).pipe(res);
});

const preferredPort = Number(process.env.PORT) || 3000;

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE' && !process.env.PORT) {
    server.listen(0, '127.0.0.1');
    return;
  }
  console.error(err);
  process.exit(1);
});

server.listen(preferredPort, '127.0.0.1', () => {
  const addr = server.address();
  console.log(`Serving ${serveRoot}`);
  console.log(`Local URL: http://127.0.0.1:${addr.port}/`);
});
