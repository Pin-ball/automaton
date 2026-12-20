uniform vec4 uZones[MAX_ZONES];
uniform int uZoneCount;

bool inZone(ivec2 cell) {
  vec2 point = vec2(cell);
  for (int i = 0; i < MAX_ZONES; i++) {
    if (i >= uZoneCount) break;
    vec4 box = uZones[i];
    if (all(greaterThanEqual(point, box.xy)) && all(lessThan(point, box.zw))) return true;
  }
  return false;
}
