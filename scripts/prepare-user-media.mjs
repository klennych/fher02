import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import ffmpegPath from 'ffmpeg-static';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const photosOutDir = path.join(rootDir, 'assets', 'photos');
const videosOutDir = path.join(rootDir, 'assets', 'user-videos');
fs.mkdirSync(photosOutDir, { recursive: true });
fs.mkdirSync(videosOutDir, { recursive: true });

const rootFiles = fs.readdirSync(rootDir);
const userPhotos = rootFiles
  .filter((f) => /\.(jpe?g|png|webp)$/i.test(f) && !/^(56c8|5b13|a79f|images)/i.test(f))
  .sort();
const userVideos = rootFiles
  .filter((f) => /\.(mp4|mov|webm)$/i.test(f))
  .sort();

console.log(`Found ${userPhotos.length} photos and ${userVideos.length} videos.`);

// 1) Process photos cleanly (auto-orient + max width/height 1080, clear no cuts)
for (const file of userPhotos) {
  const src = path.join(rootDir, file);
  const dst = path.join(photosOutDir, file.replace(/\.(png|webp|jpeg)$/i, '.jpg'));
  if (fs.existsSync(dst)) continue;
  await execFileAsync(ffmpegPath, [
    '-y',
    '-i', src,
    '-vf', "scale='min(1080,iw)':'min(1080,ih)':force_original_aspect_ratio=decrease",
    '-q:v', '3',
    dst,
  ]);
  console.log('Photo ready:', path.basename(dst));
}

// 2) Process videos concurrently (2 at a time) into universal H.264 yuv420p MP4
const queue = [...userVideos];
let doneCount = 0;

async function worker() {
  while (queue.length > 0) {
    const file = queue.shift();
    const src = path.join(rootDir, file);
    const dst = path.join(videosOutDir, file.replace(/\.(mov|webm)$/i, '.mp4'));
    if (fs.existsSync(dst) && fs.statSync(dst).size > 1000) {
      doneCount++;
      continue;
    }
    try {
      await execFileAsync(ffmpegPath, [
        '-y',
        '-i', src,
        '-vf', "scale='min(854,iw)':'min(854,ih)':force_original_aspect_ratio=decrease,scale=trunc(iw/2)*2:trunc(ih/2)*2",
        '-c:v', 'libx264',
        '-pix_fmt', 'yuv420p',
        '-preset', 'veryfast',
        '-crf', '24',
        '-c:a', 'aac',
        '-b:a', '128k',
        '-movflags', '+faststart',
        dst,
      ], { maxBuffer: 1024 * 1024 * 16 });
      doneCount++;
      const kb = Math.round(fs.statSync(dst).size / 1024);
      console.log(`[${doneCount}/${userVideos.length}] Video ready: ${file} (${kb} KB)`);
    } catch (err) {
      console.error(`Failed ${file}:`, err.message);
    }
  }
}

await Promise.all([worker(), worker()]);
console.log('All user media prepared!');
