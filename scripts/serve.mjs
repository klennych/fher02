import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const serveDir = process.argv.includes('--dist') ? path.join(rootDir, 'dist') : rootDir;
const PORT = Number(process.env.PORT || 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.json': 'application/json',
};

const photosDir = path.join(rootDir, 'assets', 'photos');
const userVideosDir = path.join(rootDir, 'assets', 'user-videos');
const feedbackLogFile = path.join(rootDir, 'feedback-log.json');

function readFeedbackLog() {
  try {
    if (fs.existsSync(feedbackLogFile)) {
      return JSON.parse(fs.readFileSync(feedbackLogFile, 'utf8'));
    }
  } catch {}
  return [];
}

function writeFeedbackLog(items) {
  fs.writeFileSync(feedbackLogFile, JSON.stringify(items, null, 2), 'utf8');
}

function listMediaFiles() {
  const photos = fs.existsSync(photosDir)
    ? fs
        .readdirSync(photosDir)
        .filter((f) => /\.(jpe?g|png|webp|gif)$/i.test(f))
        .sort()
        .map((f) => ({ type: 'photo', src: `assets/photos/${encodeURIComponent(f)}`, name: f }))
    : [];
  const videos = fs.existsSync(userVideosDir)
    ? fs
        .readdirSync(userVideosDir)
        .filter((f) => /\.(mp4|webm|mov)$/i.test(f))
        .sort()
        .map((f) => ({ type: 'video', src: `assets/user-videos/${encodeURIComponent(f)}`, name: f }))
    : [];
  return { photos, videos };
}

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  const urlPath = reqUrl.pathname;

  if (urlPath === '/api/feedback') {
    if (req.method === 'GET') {
      const code = reqUrl.searchParams.get('code') || '';
      if (code !== '1433') {
        res.writeHead(401, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Invalid admin code' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ items: readFeedbackLog() }));
      return;
    }
    if (req.method === 'POST') {
      let raw = '';
      req.on('data', (c) => { raw += c; });
      req.on('end', () => {
        try {
          const body = JSON.parse(raw || '{}');
          const stars = Number(body.stars || 0);
          const entry = {
            id: body.id || `fb_${Date.now()}`,
            stars,
            opinion: String(body.opinion || '').trim(),
            createdAt: body.createdAt || new Date().toISOString(),
          };
          const items = readFeedbackLog();
          items.unshift(entry);
          writeFeedbackLog(items.slice(0, 100));
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ ok: true, entry }));
        } catch {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: 'Bad JSON' }));
        }
      });
      return;
    }
  }

  if (urlPath === '/api/photos') {
    const { photos } = listMediaFiles();
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ photos: photos.map((p) => p.src) }));
    return;
  }

  if (urlPath === '/api/memories' || urlPath === '/assets/memories-manifest.json') {
    const { photos, videos } = listMediaFiles();
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ items: [...photos, ...videos] }));
    return;
  }

  const relPath = urlPath === '/' ? 'index.html' : decodeURIComponent(urlPath).replace(/^\/+/, '');
  const fullPath = path.resolve(serveDir, relPath);

  if (!fullPath.startsWith(serveDir) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }

  const ext = path.extname(fullPath).toLowerCase();
  const contentType = MIME[ext] || 'application/octet-stream';
  const stat = fs.statSync(fullPath);

  // Support HTTP Range requests for smooth MP4 seeking/looping
  const range = req.headers.range;
  if (range && ext === '.mp4') {
    const parts = range.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
    const chunkSize = end - start + 1;
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunkSize,
      'Content-Type': contentType,
    });
    fs.createReadStream(fullPath, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, {
    'Content-Length': stat.size,
    'Content-Type': contentType,
    'Accept-Ranges': 'bytes',
  });
  fs.createReadStream(fullPath).pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Romantic Teddy World running at http://127.0.0.1:${PORT}`);
});
