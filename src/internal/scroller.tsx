"use client"

import { type HTMLAttributes, useRef } from "react"

import { cn } from "../utils.js"

import { focusRing } from "./styles.js"
import { useHorizontalOverflow } from "./use-horizontal-overflow.js"

/**
 * A box that scrolls sideways and joins the tab order only while it
 * overflows, so keyboard users can scroll it with the arrow keys (WCAG
 * 2.1.1). A client module of its own, so `Markdown` stays server-safe.
 */
export function Scroller({
  as: Comp = "div",
  className,
  ...props
}: Omit<HTMLAttributes<HTMLElement>, "tabIndex"> & {
  /** Element to render. Default "div". */
  as?: "div" | "pre"
}) {
  const ref = useRef<HTMLDivElement & HTMLPreElement>(null)
  const scrollable = useHorizontalOverflow(ref)

  return (
    <Comp
      {...props}
      ref={ref}
      tabIndex={scrollable ? 0 : undefined}
      className={cn(focusRing, "overflow-x-auto", className)}
    />
  )
}
