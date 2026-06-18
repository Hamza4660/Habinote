# Habinote — Marketing Website

A fast, dependency-free marketing site for the Habinote habit‑tracker app. It
mirrors the app's theming: **8 accent colors** (Blue, Green, Orange, Purple,
Pink, Indigo, Mint, Rose) × **light / dark** mode, with the hero phone swapping
to the matching real screenshot.

## Run locally

No build step. Any static server works:

```bash
# Option A — the bundled tiny Node server
node server.js          # → http://localhost:5577

# Option B — Python
python3 -m http.server 5577
```

Then open http://localhost:5577

## ⚙️ Before you ship — set the App Store link

Open `script.js` and replace the placeholder at the top:

```js
const APP_STORE_URL = "https://apps.apple.com/app/habinote/idXXXXXXXXXX";
```

Every "Download on the App Store" button reads from this one constant.

## Deploy (free options)

It's plain static files, so drag‑and‑drop or point any host at this folder:

- **Netlify** – drag the folder onto app.netlify.com, or `netlify deploy`
- **Vercel** – `vercel` in this directory
- **GitHub Pages** – push to a repo, enable Pages on the root
- **Cloudflare Pages** – connect the repo, no build command, output = `/`

## Structure

```
index.html      markup + content
styles.css      theme tokens (light/dark + accents), layout, animations
script.js       theme switching, hero-screenshot swap, scroll/reveal FX
server.js       optional local preview server
assets/         logo, favicon, hero screenshots (per theme), feature shots
assets/gallery/ the 8 finished App Store screenshots (auto-scroll marquee)
```

## Editing notes

- **Accent colors** live in `script.js` (`ACCENTS`) and the swatch/pill markup
  in `index.html`. They use the exact hexes from the app's `ThemeService.swift`.
- **Hero screenshot mapping** is `SHOTS` in `script.js`. Colors without a
  dedicated capture fall back to the Blue screenshot of the current mode — add
  more `assets/hero-<mode>-<color>.png` files and extend `SHOTS` to cover them.
- **Copy / sections** are all in `index.html`.
- All motion respects `prefers-reduced-motion`.
```
