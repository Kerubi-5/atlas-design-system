"use client"

import * as React from "react"

/**
 * True while the element's content is wider than its box. Re-checked when
 * the container or its content resizes. Used so a horizontal scroller can
 * join the tab order only while it overflows (WCAG 2.1.1). `orTaller` also
 * counts content taller than the box, for a scroller with a height cap.
 */
export function useHorizontalOverflow(
  ref: React.RefObject<HTMLElement | null>,
  { orTaller = false }: { orTaller?: boolean } = {}
) {
  const [overflowing, setOverflowing] = React.useState(false)

  React.useEffect(() => {
    const element = ref.current
    if (!element || typeof ResizeObserver === "undefined") return
    const check = () =>
      setOverflowing(
        element.scrollWidth > element.clientWidth + 1 ||
          (orTaller && element.scrollHeight > element.clientHeight + 1)
      )
    check()
    const observer = new ResizeObserver(check)
    observer.observe(element)
    if (element.firstElementChild) observer.observe(element.firstElementChild)
    return () => observer.disconnect()
  }, [ref, orTaller])

  return overflowing
}

/** Scrolls a keyboard-focused `element` and its ring into `scroller`'s view. */
export function revealInline(scroller: HTMLElement, element: Element) {
  const rect = element.getBoundingClientRect()
  const focused = scroller.ownerDocument.activeElement
  if (!rect.width || !focused?.matches(":focus-visible")) return
  const box = scroller.getBoundingClientRect()
  const before = rect.left - 8 - box.left
  const after = rect.right + 8 - box.right
  if (before < 0) scroller.scrollLeft += before
  else if (after > 0) scroller.scrollLeft += Math.min(after, before)
}
