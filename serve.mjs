// Tiny local server for /build. Not used in production.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const types = {
  '.html': 'text/html', '.jpg': 'image/jpeg', '.png': 'image/png', '.pdf': 'application/pdf',
  '.woff2': 'font/woff2', '.json': 'application/json', '.xml': 'application/xml',
  '.txt': 'text/plain', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.webp': 'image/webp',
};
createServer(async (req, res) => {
  const path = normalize(new URL(req.url, 'http://x').pathname);
  try {
    const body = await readFile(join('build', path === '/' ? 'index.html' : path));
    res.writeHead(200, { 'content-type': types[extname(path)] || 'text/html' }).end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/html' }).end(await readFile('build/404.html'));
  }
}).listen(+process.env.PORT || 3000, function () { console.log(`http://localhost:${this.address().port}`); });
