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

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch (err) {
    res.writeHead(400).end('Bad request');
    return;
  }

  let target = path.resolve(ROOT, '.' + pathname);
  if (target !== ROOT && !target.startsWith(ROOT + path.sep)) {
    res.writeHead(403).end('Forbidden');
    return;
  }

  try {
    if (fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
  } catch (err) {
    // fall through: the read below reports the 404
  }

  fs.readFile(target, (err, body) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found: ' + pathname);
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(target).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(body);
  });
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
