export function repeatEveryFrame(onFrame: (now: number) => void): () => void {
  let frame = 0
  let isStopped = false
  const repeat = (now: number) => {
    onFrame(now)
    if (!isStopped) frame = requestAnimationFrame(repeat)
  }

  frame = requestAnimationFrame(repeat)

  return () => {
    isStopped = true
    cancelAnimationFrame(frame)
  }
}
