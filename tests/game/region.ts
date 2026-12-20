export function region(rows: readonly string[]) {
  const width = rows[0]?.length ?? 0
  const state = Float32Array.from(rows.join(''), (cell) => (cell === 'o' ? 1 : 0))
  return { width, height: rows.length, state }
}
