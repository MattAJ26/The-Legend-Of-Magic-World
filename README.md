# The Legend of Magic World

A choose-your-path fantasy game: pick a hero, pick a magic, and walk a linear story through a 3D world built with Vite and Three.js.

## Play online

After GitHub Pages is enabled (see below):

**https://mattaj26.github.io/The-Legend-Of-Magic-World/**

## Play locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). Use **W** / arrow keys to walk along the path, **A** / **D** to step aside, and number keys or clicks to choose dialogue options.

## Build

```bash
npm run build
npm run preview
```

Production output goes to `dist/`.

## Publish on GitHub Pages

1. Push this repo to GitHub (`origin` → `MattAJ26/The-Legend-Of-Magic-World`).
2. On GitHub: **Settings → Pages → Build and deployment → Source** → **GitHub Actions**.
3. Push to `master` (or run the **Deploy to GitHub Pages** workflow manually). The workflow in `.github/workflows/pages.yml` builds `dist/` and deploys it.
4. Open the site URL under **Settings → Pages** (same as [Play online](#play-online) above).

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