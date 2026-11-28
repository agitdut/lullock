// Minimal local static server for Lullock's browser modules.
// Run `node serve.ts`, then open http://localhost:8080.
import { readFile, realpath, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = await realpath(resolve(dirname(fileURLToPath(import.meta.url)), 'game'));
const args = process.argv.slice(2);
if (args.length && (args.length !== 2 || args[0] !== '--port')) {
  throw new Error('Usage: node serve.ts [--port PORT]');
}
const port = args.length ? Number(args[1]) : 8080;
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid port');
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
  '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg',
};
const inside = (path) => path === root || path.startsWith(root + sep);
createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  let pathname;
  try {
    pathname = decodeURIComponent((request.url || '/').split('?')[0]);
    if (pathname.includes('\0')) throw new Error('Invalid path');
  } catch {
    response.writeHead(400).end();
    return;
  }
  let path = resolve(root, '.' + pathname);
  if (!inside(path)) { response.writeHead(403).end(); return; }
  try {
    path = await realpath(path);
    if (!inside(path)) { response.writeHead(403).end(); return; }
    if ((await stat(path)).isDirectory()) path = await realpath(resolve(path, 'index.html'));
    if (!inside(path)) { response.writeHead(403).end(); return; }
    if (!(await stat(path)).isFile()) { response.writeHead(404).end(); return; }
    const body = await readFile(path);
    response.writeHead(200, {
      'Content-Type': types[extname(path).toLowerCase()] || 'application/octet-stream',
      'Content-Length': body.length,
    });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch {
    response.writeHead(404).end();
  }
}).listen(port, '127.0.0.1', () => console.log(`Lullock: http://127.0.0.1:${port}`));
