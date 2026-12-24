/**
 * Runs `check` now and each time one of `elements` changes size; returns the
 * cleanup. Does nothing without ResizeObserver, as in a bare jsdom.
 */
export function onResize(
  check: () => void,
  ...elements: ReadonlyArray<Element | null>
) {
  if (typeof ResizeObserver === "undefined") return
  check()
  const observer = new ResizeObserver(check)
  for (const element of elements) if (element) observer.observe(element)
  return () => observer.disconnect()
}
