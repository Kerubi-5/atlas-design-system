import { isValid, parseISO } from "date-fns"

/** A date the pickers accept: a `Date`, `yyyy-MM-dd`, ISO text, or a timestamp. */
export type DateLike = Date | string | number | null | undefined

/**
 * Coerce a date-like value to a local `Date`; `undefined` when it is empty or
 * not a real date. `parseISO` reads a plain calendar date (`yyyy-MM-dd`) as
 * local midnight, so it does not shift when the runtime timezone is behind
 * UTC, as `new Date("yyyy-MM-dd")` would.
 */
export function toDate(value: DateLike): Date | undefined {
  if (value == null) return undefined
  const date =
    typeof value === "string"
      ? parseISO(value.trim())
      : typeof value === "number"
        ? new Date(value)
        : value
  return isValid(date) ? date : undefined
}

/**
 * A from/to pair of days. `to` is unset while a range is half picked. Same
 * shape as Day Picker's, so either can be passed where the other is expected.
 */
export type DateRange = {
  from: Date | undefined
  to?: Date | undefined
}

/**
 * Matches calendar days, for `disabled` and `hidden`: `true` for every day,
 * one date or a list, a range, days `before` / `after` a date (both: the days
 * outside them), weekdays (`0` is Sunday), or a predicate.
 */
export type DateMatcher =
  | boolean
  | Date
  | Date[]
  | DateRange
  | { before: Date }
  | { after: Date }
  | { before: Date; after: Date }
  | { dayOfWeek: number | number[] }
  | ((date: Date) => boolean)
