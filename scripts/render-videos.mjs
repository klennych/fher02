import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
import ffmpegPath from 'ffmpeg-static';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'assets', 'videos');
fs.mkdirSync(outDir, { recursive: true });

const SCENES = [
  { id: 'welcome-hug', durationSec: 6.5 },
  { id: 'scene-1-big-hug', durationSec: 6.0 },
  { id: 'scene-2-forehead-kiss', durationSec: 6.0 },
  { id: 'scene-3-taking-care', durationSec: 7.0 },
  { id: 'scene-4-flowers', durationSec: 6.0 },
  { id: 'scene-5-cuddle-time', durationSec: 6.5 },
  { id: 'scene-6-holding-hands', durationSec: 6.0 },
  { id: 'scene-7-comforting-her', durationSec: 7.0 },
  { id: 'scene-8-starlight-love', durationSec: 6.5 },
  { id: 'hug-station-hug', durationSec: 6.0 },
  { id: 'hug-station-kiss', durationSec: 6.0 },
  { id: 'hug-station-hand', durationSec: 6.0 },
  { id: 'hug-station-extra-hug', durationSec: 7.0 },
  { id: 'gift-surprise-hug', durationSec: 6.0 },
  { id: 'gift-hug-2', durationSec: 6.0 },
  { id: 'gift-hug-3', durationSec: 6.0 },
  { id: 'moonlight-cuddle', durationSec: 6.5 },
];

const FPS = 30;
const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const executablePath = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!executablePath) {
  throw new Error('Could not find Chrome or Edge executable.');
}

function encodeVideo(outFile, frames) {
  return new Promise((resolve, reject) => {
    const ff = spawn(ffmpegPath, [
      '-y',
      '-f', 'image2pipe',
      '-vcodec', 'png',
      '-framerate', String(FPS),
      '-i', '-',
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart',
      '-crf', '20',
      '-preset', 'fast',
      outFile,
    ], { stdio: ['pipe', 'ignore', 'pipe'] });

    let stderr = '';
    ff.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
    ff.on('error', reject);
    ff.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited ${code}: ${stderr.slice(-600)}`));
    });

    (async () => {
      for (const buf of frames) {
        if (!ff.stdin.write(buf)) {
          await new Promise((r) => ff.stdin.once('drain', r));
        }
      }
      ff.stdin.end();
    })().catch(reject);
  });
}

async function main() {
  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox'],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 800, height: 500, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(path.join(__dirname, 'teddy-renderer.html')).href);

    for (const scene of SCENES) {
      const totalFrames = Math.round(scene.durationSec * FPS);
      const outFile = path.join(outDir, `${scene.id}.mp4`);
      if (!process.argv.includes('--force') && fs.existsSync(outFile)) {
        console.log(`Skipping existing ${scene.id}.mp4`);
        continue;
      }
      process.stdout.write(`Rendering ${scene.id}.mp4 (${totalFrames} frames)... `);

      const frames = [];
      for (let i = 0; i < totalFrames; i++) {
        const dataUrl = await page.evaluate((id, idx, total) => {
          window.renderFrame(id, idx, total);
          return document.getElementById('stage').toDataURL('image/png');
        }, scene.id, i, totalFrames);
        const base64 = dataUrl.slice('data:image/png;base64,'.length);
        frames.push(Buffer.from(base64, 'base64'));
      }

      await encodeVideo(outFile, frames);
      const kb = Math.round(fs.statSync(outFile).size / 1024);
      console.log(`done (${kb} KB)`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
