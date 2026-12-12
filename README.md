# Happy Birthday, Sugar Ball 💗

A handcrafted, zero-build interactive birthday website built with modern web standards, modular Vanilla HTML/CSS/JS, PWA support, and WCAG-friendly accessibility.

## Features
- **Interactive Birthday Cake**: Layered pastel cake with flickering candles, **real-time microphone blow-out detection** (with live breath meter), click/tap fallback, "Blow All", "Relight", and dynamic candle-glow dimming.
- **High-FPS Canvas Confetti Physics**: Custom HTML5 Canvas particle engine with ribbons, hearts, stars, gravity, air drag, and 3D tumble rotation.
- **Web Audio Music Box & Live Visualizer**: Polyphonic celesta synthesizer featuring *Happy Birthday* and *Starlight Lullaby* melodies plus a real-time frequency visualizer — zero external MP3s required.
- **Daydream & Starlight Dual Themes**: Switch between soft blush pastel (*Daydream*) and candlelit velvet night (*Starlight* with twinkling starfield), persisted in `localStorage`.
- **Polaroid Memory Scrapbook**: Interactive tilted polaroids with an accessible Lightbox modal (supports custom photos or illustrated gradient cards).
- **Wax-Seal Envelope Letter**: Break the wax seal to animate the envelope open and reveal your personalized birthday letter.
- **Bestie Wish Jar & 3D Gift Box**: Pull glowing reminders from the wish jar and unwrap a 3D birthday present with a redeemable Bestie Voucher.
- **Standards & Accessibility**: Semantic HTML5 landmarks, keyboard navigation, ARIA live announcements, `prefers-reduced-motion` support, SVG favicon, and PWA `manifest.json` + Service Worker.

## Easy Customization (`js/config.js`)
Everything personal lives in a single file: **`js/config.js`**.
1. Open `js/config.js`.
2. Edit `recipientName`, `senderName`, `cake.candleCount`, `memories`, `letter.paragraphs`, `compliments`, and `gift.voucherText`.
3. To add real photos to the Polaroid Scrapbook, drop your images into `assets/` and set `image: "assets/your-photo.jpg"` on any memory item in `js/config.js`.

## Run Locally or Deploy
- **Instant Local Preview**: Double-click `index.html` in any modern browser.
- **Microphone Blow-Out Note**: Browsers allow microphone access on `https://` (like GitHub Pages, Netlify, Vercel) and `http://localhost`. If opened via `file://`, clicking/tapping candles and "Blow All" work seamlessly!
- **GitHub Pages**: Push this repository to GitHub and enable GitHub Pages on the `main` branch (`/` root). No build step needed.
