import { EngineContext } from '@src/engine/engineContext.ts'
import { colorSchema } from '@src/engine/render/palette.ts'
import type { Surface, WorldOptions } from '@src/engine/types.ts'
import { parseInput } from '@src/engine/validation.ts'
import { World } from '@src/engine/world/world.ts'

export type Engine = {
  createWorld(options: WorldOptions): World
  fill(color: string): void
  dispose(): void
}

export function createEngine(surface: Surface): Engine {
  const context = new EngineContext(surface)

  return {
    createWorld(options) {
      return new World(context, options)
    },

    fill(color) {
      context.assertUsable()
      context.fillSurface(parseInput(colorSchema, color, 'color'))
    },

    dispose() {
      context.dispose()
    },
  }
}
