"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"

import {
  anchoredPanel,
  OVERLAY_COLLISION_PADDING,
  OVERLAY_SIDE_OFFSET,
} from "./internal/overlay-styles.js"
import { descriptionText, labelText } from "./internal/styles.js"
import { cn } from "./utils.js"

/**
 * Title id for the open panel. `PopoverTitle` publishes it; `PopoverContent`
 * points `aria-labelledby` at it unless the content already has a name.
 */
type PopoverLabelContextValue = {
  titleId: string | undefined
  setTitleId: (id: string | undefined) => void
}

const PopoverLabelContext =
  React.createContext<PopoverLabelContextValue | null>(null)

function Popover({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  const [titleId, setTitleId] = React.useState<string | undefined>(undefined)
  const label = React.useMemo(() => ({ titleId, setTitleId }), [titleId])

  return (
    <PopoverLabelContext.Provider value={label}>
      <PopoverPrimitive.Root data-slot="popover" {...props} />
    </PopoverLabelContext.Provider>
  )
}

function PopoverTrigger({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

function PopoverContent({
  className,
  align = "center",
  sideOffset = OVERLAY_SIDE_OFFSET,
  collisionPadding = OVERLAY_COLLISION_PADDING,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  const label = React.useContext(PopoverLabelContext)
  // aria-labelledby replaces aria-label in the accessible name, so the title
  // id is only a fallback when the content does not already name itself.
  const labelledBy =
    ariaLabelledBy ?? (ariaLabel != null ? undefined : label?.titleId)

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
        className={cn(
          anchoredPanel,
          "z-50 flex max-w-(--radix-popover-content-available-width) origin-(--radix-popover-content-transform-origin) flex-col gap-4 p-4 text-sm outline-hidden",
          className
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  )
}

function PopoverAnchor({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-1 text-sm", className)}
      {...props}
    />
  )
}

function PopoverTitle({ className, id, ...props }: React.ComponentProps<"h2">) {
  const generatedId = React.useId()
  const titleId = id ?? generatedId
  const setTitleId = React.useContext(PopoverLabelContext)?.setTitleId

  // Publish after layout so the content can label itself before paint.
  // The setter is stable, so a title id change is the only reason to republish.
  React.useLayoutEffect(() => {
    if (!setTitleId) return
    setTitleId(titleId)
    return () => setTitleId(undefined)
  }, [setTitleId, titleId])

  return (
    <h2
      data-slot="popover-title"
      id={titleId}
      className={cn(labelText, className)}
      {...props}
    />
  )
}

function PopoverDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="popover-description"
      className={cn("mt-0.5", descriptionText, className)}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
