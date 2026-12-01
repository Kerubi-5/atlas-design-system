"use client"

import * as React from "react"

import { focusRing } from "./internal/styles.js"
import { useHorizontalOverflow } from "./internal/use-horizontal-overflow.js"
import { cn } from "./utils.js"

/**
 * Read-only monospace text on a muted, bordered box: a one-line value such as
 * a token or URL, or with `multiline` a block such as pretty-printed JSON.
 * It scrolls rather than wraps, and while it overflows it joins the tab order
 * so keyboard users can scroll it with the arrow keys (WCAG 2.1.1).
 *
 * It sets no height; cap one with `className` (`max-h-48`).
 */
function CodeBlock({
  className,
  multiline = false,
  children,
  ...props
}: Omit<React.ComponentProps<"pre">, "ref"> & {
  /** Required accessible name, e.g. "API token". */
  "aria-label": string
  /** Smaller type and even padding for a block of lines. */
  multiline?: boolean
}) {
  const ref = React.useRef<HTMLPreElement>(null)
  const scrollable = useHorizontalOverflow(ref, { orTaller: true })

  return (
    <pre
      ref={ref}
      data-slot="code-block"
      role="group"
      tabIndex={scrollable ? 0 : undefined}
      className={cn(
        focusRing,
        "w-full max-w-full min-w-0 overflow-auto border bg-muted font-mono text-foreground",
        multiline ? "p-2 text-xs" : "px-3 py-2 text-sm",
        className
      )}
      {...props}
    >
      {/* Sized to the text, so the overflow check sees it change. */}
      <code className="block w-max min-w-full">{children}</code>
    </pre>
  )
}

export { CodeBlock }
