// Screenshot receiver for the ecpay-e2e-test skill.
//
// Why this exists: the Playwright MCP server runs in an isolated filesystem,
// so `browser_take_screenshot` with a `filename` saves to the MCP server's
// disk, NOT this project. This tiny HTTP server lets the Playwright side
// POST base64 screenshots back into docs/e2e/.
//
// Usage:  node scripts/e2e/shot-receiver.js        (listens on 0.0.0.0:3999)
// Save:   POST /save?name=01-login.png             (body = base64 PNG)
const http = require('http');
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', '..', 'docs', 'e2e');
fs.mkdirSync(dir, { recursive: true });

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
  if (req.method === 'POST' && req.url.startsWith('/save')) {
    const name = new URL(req.url, 'http://x').searchParams.get('name') || 'shot.png';
    const safe = name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const data = Buffer.from(Buffer.concat(chunks).toString('utf8'), 'base64');
      fs.writeFileSync(path.join(dir, safe), data);
      console.log('saved', safe, data.length);
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('ok ' + data.length);
    });
  } else {
    res.writeHead(404);
    res.end('no');
  }
});

server.listen(3999, '0.0.0.0', () => console.log('shot-receiver listening on 3999 -> ' + dir));
