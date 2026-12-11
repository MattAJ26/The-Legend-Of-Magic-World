# The Legend of Magic World

A choose-your-path fantasy game: pick a hero, pick a magic, and walk a linear story through a 3D world built with Vite and Three.js.

## Play locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). Use **W** / arrow keys to walk along the path, **A** / **D** to step aside, and number keys or clicks to choose dialogue options.

## Put it online (easy options)

Static files live in `dist/` after `npm run build`. You do **not** need GitHub Actions for any of these.

### Vercel (simplest if the repo is on GitHub)

1. Sign in at [vercel.com](https://vercel.com) with GitHub.
2. **Add New → Project** → import **The-Legend-Of-Magic-World**.
3. Leave defaults (Vite: build `npm run build`, output `dist`) → **Deploy**.

You get a public URL like `the-legend-of-magic-world.vercel.app`. Every push to GitHub can auto-redeploy.

### Netlify Drop (no config, ~1 minute)

```bash
npm install
npm run build
```

Drag the **`dist`** folder onto [app.netlify.com/drop](https://app.netlify.com/drop). Copy the random URL Netlify gives you.

### Netlify + GitHub (like Vercel)

Import the repo at [netlify.com](https://www.netlify.com): build command `npm run build`, publish directory `dist`.

---

**GitHub Pages** is possible but fussier (repo subpath, `gh-pages` branch or Actions). For a small game, Vercel or Netlify is usually less work.

## Build

```bash
npm run build
npm run preview
```

## Project layout

| Path | Role |
|------|------|
| `src/main.js` | Game loop, UI, scene transitions |
| `src/world.js` | Maps, terrain, characters, and 3D world |
| `story.js` | Story text and choices |
| `index.html`, `style.css` | Shell and presentation |
| `text-version/` | Earlier text-only CYOA (archived; live game uses `src/`) |

Root-level `game.js`, `world.js`, and `sprites.js` are legacy from an older setup and are not used by the Vite build.

## Story setup

**Heroes:** Zoey, Dave, Morgan, Lyis — each with fixed pronouns and witch/warlock roles.

**Magic:** Light, Ice, Fire, Earth, Water, Air — changes key story lines.

**Places:** Crystal Forest, Glitter Swamp, Light Ocean, Ocean Kingdom, Sun City, and more.

## Requirements

- Node.js (LTS recommended)
- npm