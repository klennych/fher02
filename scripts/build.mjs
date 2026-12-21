import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const assetsDir = path.join(rootDir, 'assets');
const photosDir = path.join(assetsDir, 'photos');
const userVideosDir = path.join(assetsDir, 'user-videos');

function listMediaManifest() {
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

  return { items: [...photos, ...videos] };
}

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

// 1) Write static memories-manifest.json for static hosting (Vercel)
const manifest = listMediaManifest();
fs.mkdirSync(assetsDir, { recursive: true });
fs.writeFileSync(
  path.join(assetsDir, 'memories-manifest.json'),
  JSON.stringify(manifest, null, 2),
  'utf8'
);

// 2) Clean and build dist/
fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

for (const file of ['index.html', 'manifest.webmanifest']) {
  const src = path.join(rootDir, file);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(distDir, file));
}

for (const dir of ['styles', 'js', 'assets']) {
  const src = path.join(rootDir, dir);
  if (fs.existsSync(src)) copyRecursive(src, path.join(distDir, dir));
}

console.log(`Built dist/ successfully with ${manifest.items.length} memories.`);
