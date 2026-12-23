uniform sampler2D uState;
uniform sampler2D uLayers;
uniform int uEdge;
uniform int uStateKind;
uniform float uLevels;
uniform float uTrailFirst;
uniform vec2 uTopLeft;
uniform float uPixelRatio;
uniform vec3 uCamera;
uniform vec3 uDead;
uniform vec3 uOutside;
uniform vec3 uGrid;
uniform vec3 uAlive;
uniform vec3 uTrail;
uniform vec3 uGradient[GRADIENT_STOPS];
uniform vec3 uHighlight;
uniform vec3 uEraseHighlight;
uniform ivec2 uHighlightedCell;
uniform vec3 uBrushOutline;
uniform bool uBrushErasing;
uniform sampler2D uStamp;
uniform ivec4 uStampRect;
uniform bool uTrails;
uniform bool uNeighborCounts;
uniform vec3 uNeighborCountAlive;
uniform vec3 uNeighborCountBorn;
uniform vec3 uNeighborCountOther;

out vec4 outColor;

const float GAP_FROM_PX = 6.0;
const float GAP_SHARE = 0.08;
const float GRID_FROM_PX = 8.0;
const float HIGHLIGHT_WIDTH_PX = 2.0;
const float DIGIT_HEIGHT = 0.36;
const float DIGIT_MAX_PIXEL_PX = 4.0;
const float TRAIL_LEVELS = 5.0;
const float TRAIL_VISIBLE = 0.04;
const float TRAIL_STRENGTH = 0.4;
const float STAMP_DIMMING = 0.7;

const float GRADIENT_AT[GRADIENT_STOPS] = float[GRADIENT_STOPS](GRADIENT_AT_VALUES);
const int GLYPHS[9] = int[9](0, 11415, 29671, 29647, 23497, 31183, 31215, 29330, 31727);

float valueAt(ivec2 cell, ivec2 size) {
  if (uEdge == EDGE_WRAP) return texelFetch(uState, (cell + size) % size, 0).r;
  if (any(lessThan(cell, ivec2(0))) || any(greaterThanEqual(cell, size))) return 0.0;
  return texelFetch(uState, cell, 0).r;
}

vec3 gradient(float t) {
  for (int i = 1; i < GRADIENT_STOPS; i++) {
    if (t <= GRADIENT_AT[i]) return mix(uGradient[i - 1], uGradient[i], (t - GRADIENT_AT[i - 1]) / (GRADIENT_AT[i] - GRADIENT_AT[i - 1]));
  }
  return uGradient[GRADIENT_STOPS - 1];
}

float smoothValue(vec2 world, ivec2 size) {
  vec2 shifted = world - 0.5;
  ivec2 base = ivec2(floor(shifted));
  vec2 t = fract(shifted);
  float top = mix(valueAt(base, size), valueAt(base + ivec2(1, 0), size), t.x);
  float bottom = mix(valueAt(base + ivec2(0, 1), size), valueAt(base + ivec2(1, 1), size), t.x);
  return mix(top, bottom, t.y);
}

bool isUnderBrush(ivec2 cell, ivec2 size) {
  vec2 offset = vec2(cell) - uBrushOutline.xy;
  if (uEdge == EDGE_WRAP) {
    offset -= vec2(size) * round(offset / vec2(size));
  } else if (any(lessThan(cell, ivec2(0))) || any(greaterThanEqual(cell, size))) {
    return false;
  }
  return dot(offset, offset) <= uBrushOutline.z * uBrushOutline.z;
}

bool isOnBrushOutline(ivec2 cell, ivec2 size, vec2 inner, float cellSize) {
  if (uBrushOutline.z <= 0.0 || !isUnderBrush(cell, size)) return false;
  float width = min(HIGHLIGHT_WIDTH_PX, cellSize / 3.0);
  return (inner.x < width && !isUnderBrush(cell + ivec2(-1, 0), size)) ||
    (cellSize - inner.x <= width && !isUnderBrush(cell + ivec2(1, 0), size)) ||
    (inner.y < width && !isUnderBrush(cell + ivec2(0, -1), size)) ||
    (cellSize - inner.y <= width && !isUnderBrush(cell + ivec2(0, 1), size));
}

float stampValueAt(ivec2 cell, ivec2 size) {
  if (uStampRect.z == 0) return -1.0;
  ivec2 offset = cell - uStampRect.xy;
  if (uEdge == EDGE_WRAP) offset = (offset + size) % size;
  if (any(lessThan(offset, ivec2(0))) || any(greaterThanEqual(offset, uStampRect.zw))) return -1.0;
  return texelFetch(uStamp, offset, 0).r;
}

int liveNeighbors(ivec2 cell, ivec2 size) {
  int count = 0;
  for (int dy = -1; dy <= 1; dy++) {
    for (int dx = -1; dx <= 1; dx++) {
      if ((dx != 0 || dy != 0) && valueAt(cell + ivec2(dx, dy), size) >= ALIVE) count++;
    }
  }
  return count;
}

vec3 withNeighborCount(vec3 color, ivec2 cell, ivec2 size, vec2 inner, float cellSize, float state) {
  int count = liveNeighbors(cell, size);
  if (count == 0) return color;
  float cellDevice = cellSize * uPixelRatio;
  float pixel = clamp(floor(cellDevice * DIGIT_HEIGHT / 5.0), 1.0, floor(DIGIT_MAX_PIXEL_PX * uPixelRatio));
  vec2 origin = floor((vec2(cellDevice) - pixel * vec2(3.0, 5.0)) * 0.5);
  ivec2 bit = ivec2(floor((inner * uPixelRatio - origin) / pixel));
  if (any(lessThan(bit, ivec2(0))) || bit.x > 2 || bit.y > 4) return color;
  if (((GLYPHS[count] >> (14 - bit.y * 3 - bit.x)) & 1) == 0) return color;
  if (state >= ALIVE) return uNeighborCountAlive;
  return count == 3 ? uNeighborCountBorn : uNeighborCountOther;
}

void main() {
  vec2 local = vec2(gl_FragCoord.x - uTopLeft.x, uTopLeft.y - gl_FragCoord.y) / uPixelRatio;
  vec2 world = uCamera.xy + local / uCamera.z;
  ivec2 size = textureSize(uState, 0);
  if (any(lessThan(world, vec2(0.0))) || any(greaterThanEqual(world, vec2(size)))) {
    outColor = vec4(uOutside, 1.0);
    return;
  }

  ivec2 cell = ivec2(floor(world));
  float cellSize = uCamera.z;
  vec2 inner = fract(world) * cellSize;
  float gap = cellSize >= GAP_FROM_PX ? max(1.0, floor(GAP_SHARE * cellSize)) : 0.0;
  float edge = min(min(inner.x, cellSize - inner.x), min(inner.y, cellSize - inner.y));
  bool inside = edge >= gap;
  float state = texelFetch(uState, cell, 0).r;

  vec3 color = uDead;
  if (cellSize >= GRID_FROM_PX && min(inner.x, inner.y) < 1.0) color = uGrid;

  if (uStateKind == STATE_BINARY) {
    float trail = texelFetch(uLayers, cell, 0).r;
    if (state >= ALIVE && inside) {
      color = uAlive;
    } else if (uTrails && trail > TRAIL_VISIBLE && inside) {
      float level = min(TRAIL_LEVELS - 1.0, floor(trail / uTrailFirst * TRAIL_LEVELS));
      color = mix(color, uTrail, (level + 1.0) / TRAIL_LEVELS * TRAIL_STRENGTH);
    }
  } else if (uStateKind == STATE_DISCRETE) {
    float level = floor(state * uLevels + 0.5);
    if (level > 0.0 && inside) color = gradient(level / uLevels);
  } else {
    color = gradient(smoothValue(world, size));
  }

  if (cell == uHighlightedCell && cellSize >= GAP_FROM_PX && edge >= gap && edge - gap < HIGHLIGHT_WIDTH_PX) {
    color = uHighlight;
  }
  float stamp = stampValueAt(cell, size);
  if (stamp >= 0.0) {
    color = mix(color, uDead, STAMP_DIMMING);
    if (inside || uStateKind == STATE_CONTINUOUS) color = mix(color, uHighlight, stamp);
  }
  if (isOnBrushOutline(cell, size, inner, cellSize)) color = uBrushErasing ? uEraseHighlight : uHighlight;
  if (uNeighborCounts) color = withNeighborCount(color, cell, size, inner, cellSize, state);

  outColor = vec4(color, 1.0);
}
