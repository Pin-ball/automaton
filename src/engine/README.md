# Engine

GPU simulation and rendering of cellular automata, from exact Conway to Lenia, driven by one configurable rule. Needs WebGL 2 with float render targets.

The engine knows nothing about the app: no React, no loop, no theme. The caller drives each step, chooses the colors and draws when it wants. Everything else goes through `index.ts`.

## Usage

```ts
import { coverCamera, createEngine, presets } from '@src/engine/index.ts'

const engine = createEngine(canvas)
const world = engine.createWorld({ width: 768, height: 480, rule: presets.conway })

world.paint([{ x: 12, y: 10, radius: 3, kind: 'set' }])
world.step()

engine.fill('#0e0b13')
world.render({ rect, camera: coverCamera(world, rect), palette })

engine.dispose()
```

## Layout

| Folder     | Role                                                         |
| ---------- | ------------------------------------------------------------ |
| `rules/`   | Rule settings, presets and neighborhood kernels.             |
| `world/`   | A simulated grid: steps, brush, protected zones, stats.      |
| `render/`  | Drawing a world into part of the canvas: camera and palette. |
| `gl/`      | WebGL plumbing: context, programs, textures, async reads.    |
| `shaders/` | The GPU programs and the constants they share with TS.       |

Invalid input throws a `RangeError`; GPU failures throw an `EngineError` with a `code`.
