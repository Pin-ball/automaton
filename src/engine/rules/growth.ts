export function gaussianGrowth(sum: number, mu: number, sigma: number): number {
  const delta = sum - mu
  return 2 * Math.exp(-(delta * delta) / (2 * sigma * sigma)) - 1
}
