# AutoCollage Studio

An automatic, client-side high-resolution photo collage generator built with Next.js, TypeScript, Tailwind CSS, and the Canvas 2D API.

## Features
- Up to 200 photos processed locally (no server uploads).
- Default 9:16 (1080 × 1920) marketplace catalog layout (large hero image, horizontal strip, balanced rows).
- 6 deterministic layout engines: Marketplace Catalog, Smart Mosaic, Uniform Grid, Pinterest Style, Scrapbook, Featured Collection.
- Export in JPG, PNG, or WebP at 720p, 1080p, 2K, or 4K with iOS Safari share fallback.
- Undo / Redo, Shuffle, hero image selection, custom background/borders/spacing, title & watermark text.

## Installation & Local Development
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

## Production Build
```bash
npm run build
npm start
```

## Deploy to Vercel
1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in Vercel.
3. Keep the default Next.js build settings (`npm run build`). No environment variables are required.
4. Click **Deploy**.
