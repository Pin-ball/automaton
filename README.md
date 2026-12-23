# Automaton

A pixel game about cellular automata. Fly from world to world, from Conway's Game of Life to Lenia, and clear each one's tasks with Luma as a guide. Simulated on the GPU, right in the browser.

Desktop only (from 1024 × 780), in a browser with WebGL 2.

## 🚀 Run

```bash
nvm use
npm install
npm run certs   # optional, HTTPS dev server (needs mkcert)
npm run dev
```

## 🎮 Play

- The map opens at `/`: click a world, then **Enter** to start it. Each world also opens at `/world/<name>`, for example `/world/first-light`.
- In a world: click or drag to draw cells, **Space** to run or freeze, **→** to step, **Esc** for the menu.
- Progress, stars and achievements are saved in the browser.

## 🕹️ Cheat codes

Typed on the map, with the arrow keys:

| Code            | What it does                                                                    |
| --------------- | ------------------------------------------------------------------------------- |
| ↑ ↑ ↓ ↓ ← → ← → | Cheat menu: lock, open or clear each world, open the challenges, erase progress |
| ↑ → ↓ ←         | The ship does a loop and Luma comments on it                                    |

## 🧰 Scripts

| Script           | What it does                                |
| ---------------- | ------------------------------------------- |
| `npm run dev`    | Dev server                                  |
| `npm run build`  | Type-check and production build             |
| `npm run check`  | Biome, type-check and tests                 |
| `npm run format` | Apply Biome fixes                           |
| `npm test`       | Unit tests (Node) and engine tests (Chrome) |

## 🛠️ Stack

Node 26, Vite, React 19 (React Compiler), TypeScript 7, Tailwind CSS 4, WebGL 2 (twgl.js), react-router, react-i18next, Biome, Vitest.

## 🗂️ Structure

| Folder          | Content                                                                 |
| --------------- | ----------------------------------------------------------------------- |
| `src/engine/`   | GPU simulation, independent from React ([README](src/engine/README.md)) |
| `src/runtime/`  | Frame loop, simulations and board input shared by every page            |
| `src/game/`     | Game logic without React: worlds, tasks, progress and world measures    |
| `src/rules/`    | The site's rules with their brush, and starting seeds                   |
| `src/patterns/` | Bestiary: known shapes per rule, in RLE or Lenia's cell format          |
| `src/features/` | Screens: world map, level, lab and achievements                         |
| `src/ui/`       | Pixel components and screen effects, without game code                  |
| `src/layout/`   | Shell, 404, error and notice screens                                    |
| `src/app/`      | Router, paths and the layout shared by the map, levels and lab          |
| `src/i18n/`     | English and French translations                                         |
| `tests/`        | Mirrors `src/`; `*.browser.test.ts` run in Chrome                       |

## 🙏 Credits

- Conway creatures: classic patterns as listed on [LifeWiki](https://conwaylife.com/wiki/) and in [Golly](https://golly.sourceforge.io/).
- Other life-like and Larger than Life creatures: from Golly's pattern collection (Bosco, bugs and bug gun by Kellie Evans and Dean Hickerson) and the [Catagolue](https://catagolue.hatsya.com/) census.
- Orbium and double Orbium: from [Lenia](https://github.com/Chakazul/Lenia) by Bert Chan, MIT License, Copyright (c) 2018 Bert Chan.
