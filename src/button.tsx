import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import type { AsChildProps } from "./internal/as-child.js"
import {
  controlSize,
  controlText,
  disabledState,
  focusRing,
  inlineIcon,
  invalidState,
  linkText,
  selectedState,
} from "./internal/styles.js"
import { Spinner } from "./spinner.js"
import { cn } from "./utils.js"

/**
 * Outline and ghost hover/focus: selected-foreground border, selected wash, and
 * `selected-foreground` text (primary in light mode, a lighter purple that
 * stays readable on dark), no muted grey fill. Used by quiet actions such as
 * "Clear selection" sitting on a selected row.
 */
const quietButtonInteraction = [
  selectedState.hover,
  "focus-visible:text-selected-foreground",
  selectedState.expanded,
].join(" ")

/**
 * Opaque disabled look for filled variants. Shared `disabledState` still
 * dims outline, ghost, and link with `opacity-50` (Calendar day buttons are
 * ghost, so they keep that dim). On a primary fill, half opacity composites
 * near-white label onto washed purple and fails contrast. The text is muted
 * because `bg-muted` with `text-foreground` is how an enabled `secondary`
 * button looks.
 */
const disabledFilledButton =
  "disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100 dark:disabled:bg-muted dark:disabled:text-muted-foreground"

const buttonVariants = cva(
  [
    focusRing,
    invalidState,
    disabledState,
    "group/button inline-flex shrink-0 items-center justify-center rounded-none border border-transparent bg-clip-padding",
    controlText,
    "transition-all select-none active:not-aria-[haspopup]:translate-y-px",
    inlineIcon.default,
  ],
  {
    variants: {
      variant: {
        default: `bg-primary text-primary-foreground hover:bg-primary/80 ${disabledFilledButton}`,
        outline: `border-input bg-transparent ${quietButtonInteraction}`,
        secondary: `bg-secondary text-secondary-foreground hover:bg-secondary/80 aria-expanded:bg-secondary aria-expanded:text-secondary-foreground ${disabledFilledButton}`,
        ghost: quietButtonInteraction,
        destructive: `bg-destructive/10 text-destructive hover:bg-destructive/15 dark:bg-destructive/20 dark:hover:bg-destructive/25 ${disabledFilledButton}`,
        link: `${linkText} hover:underline`,
      },
      size: {
        default: `${controlSize.default} gap-1.5`,
        xs: `h-7 gap-1 px-3 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 ${inlineIcon.sm}`,
        sm: `${controlSize.sm} gap-1`,
        lg: `${controlSize.lg} gap-1.5`,
        icon: "size-10",
        "icon-xs": `size-7 ${inlineIcon.sm}`,
        "icon-sm": "size-9",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  pending = false,
  disabled,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> &
  AsChildProps & {
    /**
     * An action is running: disables the button, sets `aria-busy`, and puts a
     * `Spinner` before the label, so keep the label as it is. For text
     * buttons; the spinner is not added with `asChild`.
     */
    pending?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      {...props}
    >
      {pending && !asChild ? (
        <>
          <Spinner />
          {children}
        </>
      ) : (
        children
      )}
    </Comp>
  )
}

export { Button, buttonVariants, quietButtonInteraction }
