import { createRedTexture, setRedTexture } from '@src/engine/gl/textures.ts'
import type { StampCells } from '@src/engine/render/view.ts'

export class StampTexture {
  private readonly gl: WebGL2RenderingContext
  private readonly texture: WebGLTexture
  private uploadedState: Float32Array | null = null

  constructor(gl: WebGL2RenderingContext) {
    this.gl = gl
    this.texture = createRedTexture(gl, 1, 1, new Float32Array(1))
  }

  textureFor(cells: StampCells | null): WebGLTexture {
    if (cells && cells.state !== this.uploadedState) this.upload(cells)

    return this.texture
  }

  dispose() {
    this.gl.deleteTexture(this.texture)
  }

  private upload(cells: StampCells) {
    setRedTexture(this.gl, this.texture, cells.width, cells.height, cells.state)
    this.gl.bindTexture(this.gl.TEXTURE_2D, null)
    this.uploadedState = cells.state
  }
}
