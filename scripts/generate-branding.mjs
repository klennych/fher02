import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const iconsDir = path.join(rootDir, 'assets', 'icons');
const photosDir = path.join(rootDir, 'assets', 'photos');
fs.mkdirSync(iconsDir, { recursive: true });
fs.mkdirSync(photosDir, { recursive: true });

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const executablePath = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!executablePath) throw new Error('Chrome/Edge not found');

// Save crisp SVG logo
const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1f2c64"/>
      <stop offset="55%" stop-color="#352869"/>
      <stop offset="100%" stop-color="#ff8fbe"/>
    </linearGradient>
    <linearGradient id="heart" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ff9bc4"/>
      <stop offset="100%" stop-color="#ff4d8d"/>
    </linearGradient>
  </defs>
  <rect width="240" height="240" rx="54" fill="url(#bg)"/>
  <circle cx="48" cy="46" r="3" fill="#fff6c4" opacity="0.9"/>
  <circle cx="192" cy="42" r="3.5" fill="#fff6c4" opacity="0.9"/>
  <circle cx="174" cy="76" r="2.2" fill="#fff6c4" opacity="0.8"/>
  <circle cx="64" cy="84" r="2.2" fill="#fff6c4" opacity="0.8"/>
  <!-- Glowing Heart Behind Bears -->
  <path d="M120 198 C66 156 34 124 34 88 C34 60 56 42 82 42 C99 42 112 52 120 66 C128 52 141 42 158 42 C184 42 206 60 206 88 C206 124 174 156 120 198 Z" fill="url(#heart)" opacity="0.28"/>
  <!-- Brown Teddy = Boy (Left) -->
  <g transform="translate(88, 128) scale(0.86)">
    <ellipse cx="0" cy="24" rx="28" ry="29" fill="#C88E56" stroke="#442823" stroke-width="4"/>
    <circle cx="-29" cy="-42" r="12" fill="#C88E56" stroke="#442823" stroke-width="4"/>
    <circle cx="-29" cy="-41" r="6.5" fill="#F6D99F"/>
    <circle cx="29" cy="-42" r="12" fill="#C88E56" stroke="#442823" stroke-width="4"/>
    <circle cx="29" cy="-41" r="6.5" fill="#F6D99F"/>
    <ellipse cx="0" cy="-16" rx="40" ry="34" fill="#C88E56" stroke="#442823" stroke-width="4"/>
    <ellipse cx="-20" cy="-7" rx="9" ry="6.5" fill="rgba(244,130,122,0.58)"/>
    <ellipse cx="22" cy="-7" rx="9" ry="6.5" fill="rgba(244,130,122,0.58)"/>
    <ellipse cx="2" cy="-4" rx="12.5" ry="9.5" fill="#F3D29C"/>
    <path d="M -17 -12 Q -12 -18 -7 -12" fill="none" stroke="#442823" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M 9 -12 Q 14 -18 19 -12" fill="none" stroke="#442823" stroke-width="3.2" stroke-linecap="round"/>
    <ellipse cx="2" cy="-9" rx="3.8" ry="2.5" fill="#442823"/>
    <path d="M 2 -6 L 2 -3 M -4 -3 Q -1 1 2 -3 Q 5 1 8 -3" fill="none" stroke="#442823" stroke-width="2.6" stroke-linecap="round"/>
  </g>
  <!-- White Teddy = Lalli / Girl (Right) -->
  <g transform="translate(152, 130) scale(0.86)">
    <ellipse cx="0" cy="24" rx="28" ry="29" fill="#FFFDFB" stroke="#442823" stroke-width="4"/>
    <circle cx="-29" cy="-42" r="12" fill="#FFFDFB" stroke="#442823" stroke-width="4"/>
    <circle cx="-29" cy="-41" r="6.5" fill="#FFB5C6"/>
    <circle cx="29" cy="-42" r="12" fill="#FFFDFB" stroke="#442823" stroke-width="4"/>
    <circle cx="29" cy="-41" r="6.5" fill="#FFB5C6"/>
    <ellipse cx="0" cy="-16" rx="40" ry="34" fill="#FFFDFB" stroke="#442823" stroke-width="4"/>
    <ellipse cx="-22" cy="-7" rx="9" ry="6.5" fill="rgba(255,178,198,0.8)"/>
    <ellipse cx="20" cy="-7" rx="9" ry="6.5" fill="rgba(255,178,198,0.8)"/>
    <path d="M -19 -12 Q -14 -18 -9 -12" fill="none" stroke="#442823" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M 7 -12 Q 12 -18 17 -12" fill="none" stroke="#442823" stroke-width="3.2" stroke-linecap="round"/>
    <ellipse cx="-2" cy="-9" rx="3.8" ry="2.5" fill="#442823"/>
    <path d="M -2 -6 L -2 -3 M -8 -3 Q -5 1 -2 -3 Q 1 1 4 -3" fill="none" stroke="#442823" stroke-width="2.6" stroke-linecap="round"/>
  </g>
  <!-- Center Floating Heart -->
  <path d="M120 74 C104 60 104 44 120 53 C136 44 136 60 120 74 Z" fill="url(#heart)" stroke="#fff" stroke-width="2.5"/>
</svg>`;

fs.writeFileSync(path.join(iconsDir, 'logo.svg'), logoSvg, 'utf8');

const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  args: ['--no-sandbox'],
});

try {
  const page = await browser.newPage();

  // Render 512, 192, and 180 icons from SVG
  for (const size of [512, 192, 180]) {
    await page.setViewport({ width: size, height: size, deviceScaleFactor: 1 });
    await page.setContent(`
      <!DOCTYPE html>
      <html><body style="margin:0;background:transparent;">
        <img src="data:image/svg+xml;utf8,${encodeURIComponent(logoSvg)}" width="${size}" height="${size}" style="display:block"/>
      </body></html>
    `);
    const fileName = size === 180 ? 'apple-touch-icon.png' : `icon-${size}.png`;
    await page.screenshot({ path: path.join(iconsDir, fileName), omitBackground: true });
    console.log('Generated', fileName);
  }

  // Render full-bleed 512x512 square og-icon.jpg (small icon preview for WhatsApp/Telegram)
  await page.setViewport({ width: 512, height: 512, deviceScaleFactor: 1 });
  const squareSvg = logoSvg.replace('rx="54"', 'rx="0"');
  await page.setContent(`
    <!DOCTYPE html>
    <html><body style="margin:0;background:#1f2c64;">
      <img src="data:image/svg+xml;utf8,${encodeURIComponent(squareSvg)}" width="512" height="512" style="display:block"/>
    </body></html>
  `);
  await page.screenshot({ path: path.join(iconsDir, 'og-icon.jpg'), type: 'jpeg', quality: 92 });
  console.log('Generated og-icon.jpg');

  // Render 1200x630 Open Graph Share Banner (og-share.png)
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await page.setContent(`
    <!DOCTYPE html>
    <html>
    <head>
      <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,600&family=Quicksand:wght@600;700&display=swap" rel="stylesheet" />
    </head>
    <body style="margin:0;width:1200px;height:630px;overflow:hidden;font-family:'Quicksand',sans-serif;background:radial-gradient(circle at 75% 25%, #2e3b82 0%, #16204f 52%, #0b102c 100%);color:#fff;display:flex;align-items:center;justify-content:center;position:relative;">
      <div style="position:absolute;top:-80px;left:-60px;width:420px;height:420px;border-radius:50%;background:radial-gradient(circle, rgba(255,130,195,0.34), transparent 70%);"></div>
      <div style="position:absolute;bottom:-90px;right:-40px;width:460px;height:460px;border-radius:50%;background:radial-gradient(circle, rgba(160,145,255,0.3), transparent 70%);"></div>
      <div style="position:absolute;top:48px;right:72px;width:96px;height:96px;border-radius:50%;background:radial-gradient(circle at 35% 35%, #fffce8, #ffe595 75%);box-shadow:0 0 70px rgba(255,235,160,0.55);"></div>
      <div style="display:flex;align-items:center;gap:52px;padding:48px 64px;border-radius:42px;background:rgba(20,28,70,0.68);border:2px solid rgba(255,215,238,0.32);box-shadow:0 28px 80px rgba(4,8,28,0.6);max-width:1040px;">
        <img src="data:image/svg+xml;utf8,${encodeURIComponent(logoSvg)}" width="250" height="250" style="border-radius:56px;box-shadow:0 18px 46px rgba(255,110,170,0.35);flex-shrink:0;"/>
        <div>
          <div style="display:inline-block;padding:8px 18px;border-radius:999px;background:rgba(255,155,198,0.22);border:1.5px solid rgba(255,180,215,0.45);color:#ffd5e8;font-size:20px;font-weight:700;margin-bottom:16px;">
            💌 Secret Get-Well-Soon Surprise
          </div>
          <h1 style="margin:0 0 14px;font-size:52px;line-height:1.15;color:#fff6fb;">
            A Little World Made Just For Lalli ❤️
          </h1>
          <p style="margin:0;font-size:25px;line-height:1.45;color:#e4ddff;">
            Pssttt... Someone prepared warm hugs, flowers, and endless love for you, Bangaram! 🧸🌷✨
          </p>
        </div>
      </div>
    </body>
    </html>
  `, { waitUntil: 'networkidle0' });
  await page.screenshot({ path: path.join(iconsDir, 'og-share.png') });
  console.log('Generated og-share.png');
} finally {
  await browser.close();
}
