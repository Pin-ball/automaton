import { presets } from '@src/engine/index.ts'
import { Runtime } from '@src/runtime/runtime.ts'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

let host: HTMLDivElement
let runtime: Runtime

function loseContextExtension() {
  const canvas = host.querySelector('canvas')
  const extension = canvas?.getContext('webgl2')?.getExtension('WEBGL_lose_context')
  if (!extension) throw new Error('WEBGL_lose_context is unavailable')

  return extension
}

beforeEach(() => {
  host = document.createElement('div')
  document.body.append(host)
  runtime = new Runtime(host, '#000000')
})

afterEach(() => {
  runtime.dispose()
  host.remove()
})

describe('Runtime', () => {
  it('rebuilds its worlds and calls the restore listeners once the context is back', async () => {
    const simulation = runtime.createSimulation({
      width: 8,
      height: 8,
      rule: presets.conway,
      stepsPerSecond: 10,
    })
    const lostWorld = simulation.world
    const onRestore = vi.fn(() => simulation.world.clear({ state: new Float32Array(64).fill(1) }))
    runtime.addRestoreListener(onRestore)
    const extension = loseContextExtension()

    extension.loseContext()
    await vi.waitFor(() => expect(runtime.getState().isContextLost).toBe(true))
    extension.restoreContext()
    await vi.waitFor(() => expect(runtime.getState().isContextLost).toBe(false))

    expect(runtime.getState().error).toBeNull()
    expect(onRestore).toHaveBeenCalledOnce()
    expect(simulation.world).not.toBe(lostWorld)
    expect((await simulation.world.stats()).population).toBe(64)
  })
})
