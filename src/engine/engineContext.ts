import { EngineError } from '@src/engine/errors.ts'
import { createContext } from '@src/engine/gl/context.ts'
import type { Program } from '@src/engine/gl/program.ts'
import { compileProgram, deleteProgram } from '@src/engine/gl/program.ts'
import type { Rgb } from '@src/engine/render/palette.ts'
import type { DeviceRect } from '@src/engine/render/view.ts'
import adapt from '@src/engine/shaders/adapt.frag?raw'
import cells from '@src/engine/shaders/cells.glsl?raw'
import copy from '@src/engine/shaders/copy.frag?raw'
import { DEFINES } from '@src/engine/shaders/defines.ts'
import fragment from '@src/engine/shaders/fragment.glsl?raw'
import fullscreen from '@src/engine/shaders/fullscreen.vert?raw'
import paint from '@src/engine/shaders/paint.frag?raw'
import reduce from '@src/engine/shaders/reduce.frag?raw'
import render from '@src/engine/shaders/render.frag?raw'
import step from '@src/engine/shaders/step.frag?raw'
import zones from '@src/engine/shaders/zones.glsl?raw'
import type { Surface } from '@src/engine/types.ts'

type Disposable = { dispose(): void }

type Programs = {
  step: Program
  paint: Program
  adapt: Program
  copy: Program
  reduce: Program
  render: Program
}

function compileAll(gl: WebGL2RenderingContext): Programs {
  const compile = (...parts: string[]) =>
    compileProgram(gl, fullscreen, [fragment, DEFINES, ...parts].join('\n'))
  const compileCells = (...parts: string[]) => compile(cells, ...parts)
  return {
    step: compileCells(step),
    paint: compileCells(zones, paint),
    adapt: compileCells(zones, adapt),
    copy: compileCells(copy),
    reduce: compile(reduce),
    render: compile(render),
  }
}

export class EngineContext {
  readonly gl: WebGL2RenderingContext
  readonly programs: Programs
  private surface: Surface
  private vertexArray: WebGLVertexArrayObject
  private worlds = new Set<Disposable>()
  private disposed = false
  private contextLost = false

  constructor(surface: Surface) {
    const gl = createContext(surface)
    try {
      this.programs = compileAll(gl)
    } catch (error) {
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      throw error
    }
    this.gl = gl
    this.surface = surface
    this.vertexArray = gl.createVertexArray()
    surface.addEventListener('webglcontextlost', this.onLost)
  }

  get lost(): boolean {
    return this.contextLost || this.gl.isContextLost()
  }

  register(world: Disposable) {
    this.worlds.add(world)
  }

  unregister(world: Disposable) {
    this.worlds.delete(world)
  }

  abortReason(): Error | null {
    if (this.disposed) return new EngineError('disposed', 'engine')
    if (this.lost) return new EngineError('contextLost')
    return null
  }

  assertUsable() {
    const reason = this.abortReason()
    if (reason) throw reason
  }

  beginPass(framebuffer: WebGLFramebuffer, width: number, height: number) {
    const { gl } = this
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.viewport(0, 0, width, height)
    gl.disable(gl.SCISSOR_TEST)
    gl.disable(gl.BLEND)
  }

  beginView(rect: DeviceRect) {
    const { gl } = this
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(rect.x, rect.y, rect.width, rect.height)
    gl.enable(gl.SCISSOR_TEST)
    gl.scissor(rect.x, rect.y, rect.width, rect.height)
    gl.disable(gl.BLEND)
  }

  endView() {
    this.gl.disable(this.gl.SCISSOR_TEST)
  }

  fillSurface([red, green, blue]: Rgb) {
    const { gl } = this
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.disable(gl.SCISSOR_TEST)
    gl.clearColor(red, green, blue, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
  }

  drawFullscreen() {
    const { gl } = this
    gl.bindVertexArray(this.vertexArray)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.bindVertexArray(null)
  }

  endPass() {
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null)
  }

  dispose() {
    if (this.disposed) return
    for (const world of [...this.worlds]) world.dispose()
    this.surface.removeEventListener('webglcontextlost', this.onLost)
    if (!this.lost) {
      const { gl } = this
      for (const program of Object.values(this.programs)) deleteProgram(gl, program)
      gl.deleteVertexArray(this.vertexArray)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
    this.disposed = true
  }

  private onLost = () => {
    this.contextLost = true
  }
}
