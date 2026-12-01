import * as React from "react"
import { Slot } from "radix-ui"

import type { AsChildProps } from "./internal/as-child.js"
import { focusRing, linkText } from "./internal/styles.js"
import { cn } from "./utils.js"

/**
 * A link inside a sentence or a form: brand-colored and underlined, taking
 * the surrounding text size. Pass `asChild` to style a router link such as
 * Next `Link`.
 */
function TextLink({
  asChild,
  className,
  ...props
}: React.ComponentProps<"a"> & AsChildProps) {
  const Comp = asChild ? Slot.Root : "a"

  return (
    <Comp
      data-slot="text-link"
      className={cn(focusRing, linkText, className)}
      {...props}
    />
  )
}

export { TextLink }
