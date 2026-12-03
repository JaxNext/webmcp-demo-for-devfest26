#!/usr/bin/env node
// serve.js — zero-dependency static server for the workshop demo.
//
//   node serve.js            → http://localhost:7788/
//   node serve.js 8080       → different port
//   node serve.js --no-open  → don't launch a browser
//
// No npm install, no network: everything is node: built-ins, so it works on a
// venue Wi-Fi that has given up. Run it from this folder (whiteboard-demo/).

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { exec } = require('node:child_process');

const ROOT = __dirname;
const args = process.argv.slice(2);
const PORT = Number(args.find((a) => /^\d+$/.test(a)) || 7788);
const OPEN = !args.includes('--no-open');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
};

function sendFile(res, filePath, label) {
  fs.readFile(filePath, (err, body) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('未找到：' + label);
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(body);
  });
}

const server = http.createServer((req, res) => {
  let url;
  let pathname;
  try {
    url = new URL(req.url, 'http://localhost');
    pathname = decodeURIComponent(url.pathname);
  } catch (err) {
    res.writeHead(400).end('请求无效');
    return;
  }

  const target = path.resolve(ROOT, '.' + pathname);
  if (target !== ROOT && !target.startsWith(ROOT + path.sep)) {
    res.writeHead(403).end('禁止访问');
    return;
  }

  let stats;
  try {
    stats = fs.statSync(target);
  } catch (err) {
    sendFile(res, target, pathname); // reports the 404
    return;
  }

  if (!stats.isDirectory()) {
    sendFile(res, target, pathname);
    return;
  }

  // Like GitHub Pages: /dir → /dir/, so relative links inside index.html resolve.
  if (!url.pathname.endsWith('/')) {
    res.writeHead(301, { Location: url.pathname + '/' + url.search });
    res.end();
    return;
  }

  // Like GitHub Pages: a directory serves its index.html, or 404s.
  sendFile(res, path.join(target, 'index.html'), pathname);
});

server.listen(PORT, () => {
  const url = 'http://localhost:' + PORT;
  console.log('');
  console.log('  Whiteboard demo served from ' + ROOT);
  console.log('  Open: ' + url);
  console.log('  Press Ctrl+C to stop.');
  console.log('');

  if (!OPEN) return;
  const cmd =
    process.platform === 'darwin' ? 'open "' + url + '"'
    : process.platform === 'win32' ? 'start "" "' + url + '"'
    : 'xdg-open "' + url + '"';
  exec(cmd, () => {});
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error('Port ' + PORT + ' is already in use. Try: node serve.js ' + (PORT + 1));
  } else {
    console.error(err.message);
  }
  process.exit(1);
});
