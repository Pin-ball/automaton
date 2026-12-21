export async function animationsFinished(element: Element | null | undefined): Promise<void> {
  if (!element) return

  await Promise.allSettled(element.getAnimations().map((animation) => animation.finished))
}
