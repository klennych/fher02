# A Little World Made Just For Lalli ❤️🧸

A secret, interactive, romantic get-well-soon storybook web app crafted with 2D kawaii white & brown teddy bear animations, custom MP4 clips, interactive love-language chapters, background music, and a personalized photo/video gallery.

## ✨ Features

- **Secret Password Entrance (`1438`)**: Animated starry-night sky, swaying flowers, glowing moon, 4-digit keypad with show/hide toggle, heart enter button, and a bear-hug unlock animation.
- **16-Page Storybook Experience**: Page-to-page transitions with zero vertical page scrolling, desktop page dots, mobile horizontal swipe gestures, and an iPhone-style floating bottom icon bar (`Back`, `Home`, `Story`, `Hugs`, `Gallery`, `Next`).
- **17 Unique Animated Teddy Bear Videos**: Custom-rendered looping H.264 MP4 clips across Welcome, the 8-Scene Love Story Theater, Teddy Bear Hug Station (4 buttons), Surprise Gift (3 clips), and Moonlight Love.
- **Interactive Love Languages & Surprises**:
  - **Heartfelt Letter**: Envelope with heart seal + live handwritten typing reveal.
  - **Magical Flower Garden**: Blooming roses, tulips, sunflowers, butterflies, fireflies, and a *Send 100 Flowers* celebration.
  - **Care Cards, Care Menu, Open When Notes, Date Wishlist & Love Coupons**: Personalized with waffles, blue mocktail, coffee, and sweet Telugu-English affection.
  - **Mood-Booster Spin Wheel & Bear Poke**: Spin for instant surprises and tap any teddy bear to make it bounce with cute speech bubbles.
- **Random Photos & Videos Gallery**: Mixed low cards & tall screen frames with zero cropping (`object-fit: contain`), color-coded ID badges (`#LAL-01`..`#LAL-63`), filters, shuffle, and full-screen lightbox with video audio.
- **Smart Persistence**: Refreshing or reopening while unlocked keeps you on your exact page; logging out or entering `1438` fresh resets all selections/coupons cleanly.
- **PWA & Social Share Ready**: Includes `manifest.webmanifest`, custom teddy couple logo/icons, and a `1200×630` Open Graph share card (`assets/icons/og-share.png`).

---

## 📁 Project Structure

```text
├── index.html                  # Main 16-page storybook app
├── manifest.webmanifest        # PWA manifest & mobile home-screen config
├── vercel.json                 # Vercel build, output, and cache headers
├── .gitattributes              # Git LFS tracking rules for assets/** media
├── .gitignore                  # Ignores node_modules, dist, and raw root media
├── styles/
│   └── main.css                # Responsive desktop, laptop & mobile styles
├── js/
│   ├── app.js                  # Navigation, typing engine, persistence & interactions
│   ├── bears.js                # Consistent 2D kawaii white & brown teddy SVGs
│   ├── audio.js                # Web Audio gentle piano/music-box & SFX
│   └── effects.js              # Starfields, aurora, flower garden & bursts
├── assets/
│   ├── icons/                  # Logo SVG, PWA icons & og-share.png
│   ├── videos/                 # 17 unique teddy bear MP4 clips
│   ├── photos/                 # Web-optimized photos for Memories gallery
│   ├── user-videos/            # Web-optimized H.264 user videos for Memories
│   └── memories-manifest.json  # Generated gallery manifest for static hosting
└── scripts/
    ├── build.mjs               # Generates memories-manifest.json & dist/
    ├── serve.mjs               # Local static + Range-streaming dev/preview server
    ├── teddy-renderer.html     # Canvas character rig for teddy bear videos
    ├── render-videos.mjs       # Renders the 17 teddy MP4 clips via Puppeteer+FFmpeg
    ├── prepare-user-media.mjs  # Optimizes dropped photos/videos into assets/
    └── generate-branding.mjs   # Generates logo, icons, and og-share.png
```

---

## 🚀 Local Development

```bash
# Install dev dependencies (only needed if re-rendering videos/media)
npm install

# Run local server (http://127.0.0.1:4173)
npm start

# Build static production bundle into dist/
npm run build

# Preview the built dist/ folder locally
npm run preview
```

To add new photos or videos to the gallery, place them in `assets/photos/` or `assets/user-videos/` (or run `npm run prepare-media` on raw files in the root), then run `npm run build`.

---

## 📦 Pushing to GitHub (with Git LFS)

All media files in `assets/` are tracked via **Git LFS** (`.gitattributes`):

```bash
git lfs install
git add .
git commit -m "Initial commit: A Little World For Lalli"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

---

## ▲ Deploying on Vercel

This repository includes a pre-configured `vercel.json`. When importing the GitHub repository into Vercel:

1. **Framework Preset**: `Other`
2. **Install Command**: `npm install --omit=dev`
3. **Build Command**: `npm run build`
4. **Output Directory**: `dist`
5. **Enable Git LFS**: Go to **Project Settings → Git → Git LFS** and toggle it **On** so Vercel fetches all `.mp4`, `.jpg`, and `.png` assets during build.
