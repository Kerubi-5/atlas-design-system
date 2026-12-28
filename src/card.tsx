import * as React from "react"

import { descriptionText } from "./internal/styles.js"
import { cn } from "./utils.js"

/** Roles ARIA gives no accessible name; a `div` without a role has none too. */
const unnamedRoles = new Set(["generic", "none", "presentation"])

/**
 * Size and flush padding live in `--card-p` (set here, read from `theme.css`
 * `@layer components`) so a utility `px-0` / `py-0` on Card or its sections
 * overrides it without `!`. `flush` sets the variable to 0 so lists and
 * tables can run edge to edge. `phonePadding="sm"` uses the small card
 * padding below `sm` only, so a full-width control fits a narrow phone
 * without a local `--card-p` class. `min-h-min shrink-0` keeps the card from
 * collapsing inside a bounded flex column. `min-w-0` lets nested tables
 * scroll instead of widening the card. Direct `img` children still clip to
 * the card box; other flush children stay visible.
 */
function Card({
  className,
  size = "default",
  flush = false,
  phonePadding = "default",
  role,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: React.ComponentProps<"div"> & {
  /** `sm` tightens padding and gaps. Default `default`. */
  size?: "default" | "sm"
  /** Remove the padding so lists and tables run edge to edge. Default `false`. */
  flush?: boolean
  /**
   * Padding below the `sm` breakpoint. `sm` uses the small card padding
   * there and the `size` padding from `sm` up. Default `default` keeps the
   * `size` padding at every width. Ignored when `flush` is set.
   */
  phonePadding?: "default" | "sm"
}) {
  const canName = role && !unnamedRoles.has(role)
  return (
    <div
      data-slot="card"
      data-size={size}
      data-phone-padding={phonePadding}
      role={role}
      aria-label={canName ? ariaLabel : undefined}
      aria-labelledby={canName ? ariaLabelledBy : undefined}
      className={cn(
        "group/card flex min-h-min min-w-0 shrink-0 flex-col bg-card text-sm text-card-foreground shadow-sm ring-1 ring-foreground/5 has-[>img]:overflow-hidden has-[>img:first-child]:pt-0 *:[img:first-child]:rounded-none *:[img:last-child]:rounded-none",
        size === "sm"
          ? "gap-5 [--card-p:--spacing(5)]"
          : "gap-8 [--card-p:--spacing(8)]",
        // Below `sm` only. `flush` stays 0 at every width, so it skips this.
        phonePadding === "sm" && !flush && "max-sm:[--card-p:--spacing(5)]",
        flush && "[--card-p:0px]",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "group/card-header @container/card-header grid min-w-0 auto-rows-min items-start gap-1.5 rounded-none has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto]",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({
  as: Component = "div",
  variant = "default",
  className,
  ...props
}: React.ComponentProps<"div"> & {
  /** Element to render, e.g. a heading level for the outline. Default `div`. */
  as?: "div" | "h1" | "h2" | "h3" | "h4"
  /**
   * `plain` is sentence case without tracking or uppercase, for titles that
   * should read as words (dashboard cards, settings). Default `default`.
   */
  variant?: "default" | "plain"
}) {
  return (
    <Component
      data-slot="card-title"
      data-variant={variant}
      className={cn(
        "font-heading text-base",
        variant === "plain"
          ? "font-medium tracking-normal normal-case"
          : "font-semibold tracking-wider uppercase",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn(descriptionText, className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("min-w-0", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex min-w-0 items-center", className)}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
