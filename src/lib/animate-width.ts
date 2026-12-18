const cleanupMap = new WeakMap<HTMLElement, () => void>()

export function measureLayoutWidth(el: HTMLElement): number {
  const width = parseFloat(window.getComputedStyle(el).width)
  return Number.isFinite(width) ? width : el.offsetWidth
}

export function cancelElementWidthAnimation(el: HTMLElement): number {
  const currentWidth = measureLayoutWidth(el)
  cleanupMap.get(el)?.()
  return currentWidth
}

export function animateElementWidth(
  el: HTMLElement,
  fromWidth: number,
  toWidth: number
) {
  if (Math.abs(toWidth - fromWidth) < 1.5) return
  if (el.closest('[aria-busy="true"]')) return
  if (
    typeof window === "undefined" ||
    !window.matchMedia("(prefers-reduced-motion: no-preference)").matches
  ) {
    return
  }

  cleanupMap.get(el)?.()

  el.style.width = `${fromWidth}px`
  el.style.overflow = "hidden"
  void el.offsetWidth

  el.dataset.resizing = "true"
  el.style.width = `${toWidth}px`

  const finish = () => {
    window.clearTimeout(timerId)
    el.removeEventListener("transitionend", onEnd)
    delete el.dataset.resizing
    el.style.width = ""
    el.style.overflow = ""
    cleanupMap.delete(el)
  }

  const onEnd = (event: TransitionEvent) => {
    if (event.target === el && event.propertyName === "width") {
      finish()
    }
  }

  const timerId = window.setTimeout(finish, 320)
  el.addEventListener("transitionend", onEnd)
  cleanupMap.set(el, finish)
}
