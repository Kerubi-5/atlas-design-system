import type * as React from "react"

import { Label } from "./label.js"
import { cn } from "./utils.js"

/**
 * `id` of the description `SettingRow` renders for `htmlFor`. Pass it as
 * `aria-describedby` on the control so the hint is read with the name.
 */
function settingRowDescriptionId(htmlFor: string): string {
  return `${htmlFor}-description`
}

/**
 * Phone: full width, and able to shrink inside the card.
 * From `sm`: max-content, and it does not shrink, so a `w-full min-w-0`
 * control (SelectTrigger, Input) stays as wide as its content. Apps do not
 * add `sm:w-max sm:min-w-max` on the control.
 */
const controlSlotClass =
  "w-full max-w-full min-w-0 sm:w-max sm:min-w-max sm:shrink-0"

type SettingRowProps = {
  /** Sentence-case name of the setting. */
  title: React.ReactNode
  /** Muted hint under the title. */
  description?: React.ReactNode
  /** `id` of the control the title labels. The control keeps this id. */
  htmlFor: string
  /**
   * Trailing control. When omitted, `children` fill this slot instead.
   */
  control?: React.ReactNode
  /**
   * Trailing control when `control` is omitted. With both, extra content
   * under the row (nested actions).
   */
  children?: React.ReactNode
} & Omit<React.ComponentProps<"div">, "title" | "children">

/**
 * One settings row: a sentence-case title and optional description on the
 * leading side, and a control on the trailing edge. Stacks as a column
 * below `sm`; from `sm` the control sits beside the copy at its natural
 * width, so a `w-full` Select or Input does not need `sm:w-max` on itself.
 *
 * Use this for preference lists (a Switch, Select, or short action per
 * row). Use `Field` with `orientation="responsive"` for form fields: that
 * layout follows the FieldGroup container at `@md` and keeps uppercase
 * field labels.
 *
 * Wire the control's `aria-describedby` to `settingRowDescriptionId(htmlFor)`
 * when a description is present.
 */
function SettingRow({
  title,
  description,
  htmlFor,
  control,
  children,
  className,
  ...props
}: SettingRowProps) {
  const trailing = control ?? children
  const extra = control ? children : undefined
  const descriptionId = settingRowDescriptionId(htmlFor)

  return (
    <div data-slot="setting-row" className={cn(className)} {...props}>
      <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-x-4">
        <div className="min-w-0">
          <Label htmlFor={htmlFor} variant="plain">
            {title}
          </Label>
          {description ? (
            <p
              id={descriptionId}
              data-slot="setting-row-description"
              className="text-xs text-muted-foreground"
            >
              {description}
            </p>
          ) : null}
        </div>
        {trailing ? (
          <div data-slot="setting-row-control" className={controlSlotClass}>
            {trailing}
          </div>
        ) : null}
      </div>
      {extra}
    </div>
  )
}

export { SettingRow, settingRowDescriptionId }
export type { SettingRowProps }
