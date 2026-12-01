"use client"

import * as React from "react"
import { CheckIcon, CopyIcon, XIcon } from "lucide-react"

import { Button } from "./button.js"
import { focusRing } from "./internal/styles.js"
import { useHorizontalOverflow } from "./internal/use-horizontal-overflow.js"
import { cn } from "./utils.js"

const copyStates = {
  idle: { Icon: CopyIcon, message: "" },
  copied: { Icon: CheckIcon, message: "Copied" },
  failed: { Icon: XIcon, message: "Could not copy" },
}

/** Copies `text()`; the icon and a live message confirm it, without a toast. */
function CopyButton({ label, text }: { label: string; text: () => string }) {
  const [state, setState] = React.useState<keyof typeof copyStates>("idle")
  const { Icon, message } = copyStates[state]

  React.useEffect(() => {
    if (state === "idle") return
    const timer = setTimeout(() => setState("idle"), 2000)
    return () => clearTimeout(timer)
  }, [state])

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={label}
        className="self-start"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text())
            setState("copied")
          } catch {
            setState("failed")
          }
        }}
      >
        <Icon aria-hidden="true" />
      </Button>
      <span role="status" className="sr-only">
        {message}
      </span>
    </>
  )
}

/**
 * Read-only monospace text on a muted, bordered box: a one-line value such as
 * a token or URL, or with `multiline` a block such as pretty-printed JSON.
 * It scrolls rather than wraps, and while it overflows it joins the tab order
 * so keyboard users can scroll it with the arrow keys (WCAG 2.1.1).
 * `copyable` adds a button that copies the text.
 *
 * It sets no height; cap one with `className` (`max-h-48`).
 */
function CodeBlock({
  className,
  contentClassName,
  multiline = false,
  copyable = false,
  "aria-label": ariaLabel,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  /** Required accessible name of the text, e.g. "API token". */
  "aria-label": string
  /** Smaller type and even padding for a block of lines. */
  multiline?: boolean
  /** Adds a button, named "Copy <aria-label>", that copies the text. */
  copyable?: boolean
  /** Classes for the scrolling text inside the box. */
  contentClassName?: string
}) {
  const ref = React.useRef<HTMLPreElement>(null)
  const scrollable = useHorizontalOverflow(ref, { orTaller: true })

  return (
    <div
      data-slot="code-block"
      className={cn(
        "flex w-full max-w-full min-w-0 border bg-muted font-mono text-foreground",
        multiline ? "text-xs" : "text-sm",
        className
      )}
      {...props}
    >
      <pre
        ref={ref}
        data-slot="code-block-content"
        role="group"
        aria-label={ariaLabel}
        tabIndex={scrollable ? 0 : undefined}
        className={cn(
          focusRing,
          "min-w-0 flex-1 overflow-auto",
          multiline ? "p-2" : "px-3 py-2",
          contentClassName
        )}
      >
        {/* Sized to the text, so the overflow check sees it change. */}
        <code className="block w-max min-w-full">{children}</code>
      </pre>
      {copyable && (
        <CopyButton
          label={`Copy ${ariaLabel}`}
          text={() => ref.current?.textContent ?? ""}
        />
      )}
    </div>
  )
}

export { CodeBlock }
