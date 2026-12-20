export function repeatEveryFrame(onFrame: (now: number) => void): () => void {
  let frame = 0
  const repeat = (now: number) => {
    onFrame(now)
    frame = requestAnimationFrame(repeat)
  }

  frame = requestAnimationFrame(repeat)

  return () => cancelAnimationFrame(frame)
}
