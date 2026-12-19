import { useState } from "react"
import { describe, expect, it, vi } from "vitest"

import {
  DateTimePickerButton,
  resolveTimeStep,
} from "../src/date-time-picker.js"
import { FormDateTimePickerField } from "../src/form/date-time-picker-field.js"

import {
  createUser,
  day,
  expectFormControlTrigger,
  findPopoverContent,
  getDayButton,
  october,
  openPicker,
  render,
  screen,
  waitFor,
  waitForNoRole,
} from "./helpers.js"

const afternoon = new Date(2026, 9, 10, 14, 30)

function DateTimePickerHarness({
  initial = null,
  timeStep,
  placeholder = "Pick a date and time",
  onChange,
}: {
  initial?: Date | null
  timeStep?: number
  placeholder?: string
  onChange?: (date: Date | null) => void
}) {
  const [value, setValue] = useState<Date | null>(initial)
  return (
    <DateTimePickerButton
      value={value}
      onChange={(next) => {
        setValue(next)
        onChange?.(next)
      }}
      timeStep={timeStep}
      defaultMonth={october}
      placeholder={placeholder}
    />
  )
}

/** The harness on `afternoon` with its calendar open. */
async function openAfternoon() {
  const user = createUser()
  const onChange = vi.fn<(date: Date | null) => void>()
  render(<DateTimePickerHarness initial={afternoon} onChange={onChange} />)
  const trigger = screen.getByRole("button", { name: /October 10.*2:30/ })
  await user.click(trigger)
  expect(await screen.findByRole("grid")).toBeVisible()
  return { user, onChange, trigger }
}

describe("resolveTimeStep", () => {
  it("defaults to 15 and rejects values that do not divide 60", () => {
    expect(resolveTimeStep(undefined)).toBe(15)
    expect(resolveTimeStep(15)).toBe(15)
    expect(resolveTimeStep(1)).toBe(1)
    expect(resolveTimeStep(60)).toBe(60)
    expect(resolveTimeStep(7)).toBe(15)
    expect(resolveTimeStep(0)).toBe(15)
    expect(resolveTimeStep(-5)).toBe(15)
  })
})

describe("DateTimePickerButton", () => {
  it("opens, keeps the popover open after a day, then sets the time", async () => {
    const user = createUser()
    const onChange = vi.fn<(date: Date | null) => void>()
    render(<DateTimePickerHarness onChange={onChange} />)

    const trigger = screen.getByRole("button", { name: "Pick a date and time" })
    expectFormControlTrigger(trigger)
    expect(trigger).toHaveAttribute("data-empty", "true")

    await user.click(trigger)
    expect(await screen.findByRole("grid")).toBeVisible()
    expect(screen.getByRole("group", { name: "Time" })).toBeInTheDocument()
    expect(screen.getByRole("combobox", { name: "Hour" })).toBeDisabled()
    expect(screen.getByRole("combobox", { name: "Minute" })).toBeDisabled()

    await user.click(getDayButton(day(15)))

    expect(screen.getByRole("grid")).toBeVisible()
    const afterDay = onChange.mock.calls.at(-1)?.[0]
    expect(afterDay).toBeInstanceOf(Date)
    expect(afterDay?.getFullYear()).toBe(2026)
    expect(afterDay?.getMonth()).toBe(9)
    expect(afterDay?.getDate()).toBe(15)
    expect(afterDay?.getHours()).toBe(0)
    expect(afterDay?.getMinutes()).toBe(0)
    expect(afterDay?.getSeconds()).toBe(0)

    const hour = screen.getByRole("combobox", { name: "Hour" })
    const minute = screen.getByRole("combobox", { name: "Minute" })
    expect(hour).toBeEnabled()
    expect(minute).toBeEnabled()

    await user.click(hour)
    await user.click(await screen.findByRole("option", { name: "14" }))
    const afterHour = onChange.mock.calls.at(-1)?.[0]
    expect(afterHour?.getHours()).toBe(14)
    expect(afterHour?.getMinutes()).toBe(0)
    expect(screen.getByRole("grid")).toBeVisible()

    await user.click(screen.getByRole("combobox", { name: "Minute" }))
    await user.click(await screen.findByRole("option", { name: "30" }))
    const afterMinute = onChange.mock.calls.at(-1)?.[0]
    expect(afterMinute?.getDate()).toBe(15)
    expect(afterMinute?.getHours()).toBe(14)
    expect(afterMinute?.getMinutes()).toBe(30)
    expect(afterMinute?.getSeconds()).toBe(0)
    expect(screen.getByRole("grid")).toBeVisible()
    expect(
      screen.getByRole("button", { name: /October 15.*2:30/ })
    ).toBeInTheDocument()
  })

  it("keeps the time selects controlled from empty, through a day, to cleared", async () => {
    // Empty means "" (no value), never undefined: a Select that switches
    // between uncontrolled and controlled warns and can show a stale value.
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    try {
      const user = createUser()
      render(<DateTimePickerHarness />)
      const trigger = screen.getByRole("button", {
        name: "Pick a date and time",
      })
      await user.click(trigger)
      expect(await screen.findByRole("grid")).toBeVisible()
      await user.click(getDayButton(day(15)))
      expect(screen.getByRole("combobox", { name: "Hour" })).toHaveTextContent(
        "00"
      )
      await user.click(screen.getByRole("button", { name: "Clear" }))
      await waitForNoRole("grid")
      await user.click(trigger)
      expect(await screen.findByRole("grid")).toBeVisible()
      expect(screen.getByRole("combobox", { name: "Hour" })).toHaveTextContent(
        "––"
      )
      const switches = warn.mock.calls
        .map((call) => call.join(" "))
        .filter((message) => message.includes("is changing from"))
      expect(switches).toEqual([])
    } finally {
      warn.mockRestore()
    }
  })

  it("keeps the value and the popover when the selected day is clicked again", async () => {
    const { user, onChange, trigger } = await openAfternoon()

    // Day Picker would deselect the day; the picker ignores that so a set
    // time is not dropped by an accidental second tap. Clear is the way out.
    await user.click(getDayButton(day(10)))
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByRole("grid")).toBeVisible()
    expect(trigger).toHaveAttribute("data-empty", "false")
  })

  it("preserves the clock when the calendar day changes", async () => {
    const { user, onChange } = await openAfternoon()

    await user.click(getDayButton(day(20)))
    const next = onChange.mock.calls.at(-1)?.[0]
    expect(next?.getDate()).toBe(20)
    expect(next?.getHours()).toBe(14)
    expect(next?.getMinutes()).toBe(30)
    expect(screen.getByRole("grid")).toBeVisible()
  })

  it("clears the value and returns to the placeholder", async () => {
    const { user, onChange, trigger } = await openAfternoon()
    expect(trigger).toHaveAttribute("data-empty", "false")

    await user.click(screen.getByRole("button", { name: "Clear" }))
    await waitForNoRole("grid")
    expect(onChange).toHaveBeenLastCalledWith(null)
    expect(trigger).toHaveTextContent("Pick a date and time")
    expect(trigger).toHaveAttribute("data-empty", "true")
    expect(trigger).toHaveFocus()
  })

  it("closes on Escape and returns focus to the trigger", async () => {
    const { user, trigger } = await openAfternoon()

    await user.keyboard("{Escape}")
    await waitForNoRole("grid")
    expect(trigger).toHaveFocus()
  })

  // WAI-ARIA APG date picker dialog: a named dialog, focus on the date.
  it("opens a named dialog with focus on the selected day", async () => {
    const user = createUser()
    render(<DateTimePickerButton value={afternoon} onChange={() => {}} />)

    await openPicker(user, /October 10/)
    expect(screen.getByRole("dialog")).toHaveAccessibleName(
      "Choose date and time"
    )
    await waitFor(() => expect(getDayButton(afternoon)).toHaveFocus())
  })

  it("forwards aria-describedby to the trigger", () => {
    render(
      <>
        <span id="starts-hint">Local time</span>
        <DateTimePickerButton
          value={afternoon}
          onChange={() => {}}
          aria-describedby="starts-hint"
        />
      </>
    )
    expect(
      screen.getByRole("button", { name: /October 10/ })
    ).toHaveAccessibleDescription("Local time")
  })

  it("limits minute options to the time step and still lists an off-step value", async () => {
    const user = createUser()
    render(
      <DateTimePickerButton
        value={new Date(2026, 9, 10, 14, 7)}
        onChange={() => {}}
        timeStep={15}
        defaultMonth={october}
      />
    )

    await user.click(screen.getByRole("button", { name: /October 10/ }))
    await user.click(screen.getByRole("combobox", { name: "Minute" }))

    const options = await screen.findAllByRole("option")
    const labels = options.map((option) => option.textContent)
    expect(labels).toEqual(["00", "07", "15", "30", "45"])
  })

  it("clamps the popover so a 390px viewport can keep it on-screen", async () => {
    const user = createUser()
    render(
      <DateTimePickerButton
        value={afternoon}
        onChange={() => {}}
        defaultMonth={october}
      />
    )

    await user.click(screen.getByRole("button", { name: /October 10.*2:30/ }))
    const popover = await findPopoverContent()

    expect(screen.getAllByRole("grid")).toHaveLength(1)
    const classes = popover.className.split(/\s+/)
    expect(classes).toContain("w-auto")
    expect(classes).toContain("min-w-0")
    expect(classes).toContain("max-w-(--radix-popover-content-available-width)")
    expect(classes).toContain(
      "max-h-(--radix-popover-content-available-height)"
    )
    expect(classes).toContain("overflow-y-auto")
    expect(popover.className).not.toMatch(/\bw-72\b/)
    expect(screen.getByRole("group", { name: "Time" }).className).toMatch(
      /\bmin-w-0\b/
    )
  })

  it("forwards side to the popover", async () => {
    const user = createUser()
    render(
      <DateTimePickerButton
        value={afternoon}
        onChange={() => {}}
        side="top"
        defaultMonth={october}
      />
    )

    await user.click(screen.getByRole("button", { name: /October 10.*2:30/ }))
    const popover = await findPopoverContent()
    expect(popover).toHaveAttribute("data-side", "top")
  })

  it("limits the days to minDate and maxDate", async () => {
    const user = createUser()
    render(
      <DateTimePickerButton
        value={new Date(2026, 9, 15, 9, 30)}
        minDate={day(10)}
        maxDate={day(20)}
        onChange={() => {}}
      />
    )
    await openPicker(user, /^October 15/)
    expect(getDayButton(day(9))).toBeDisabled()
    expect(getDayButton(day(21))).toBeDisabled()
  })
})

describe("FormDateTimePickerField", () => {
  it("associates the label and opens from the labelled trigger", async () => {
    const user = createUser()
    render(
      <FormDateTimePickerField
        value={afternoon}
        onValueChange={() => {}}
        label="Starts"
      />
    )

    const trigger = screen.getByLabelText("Starts")
    expectFormControlTrigger(trigger)
    expect(trigger).toHaveTextContent(/October 10.*2:30/)
    // Labelled by the label and itself, so the picked date and time are read.
    // The <label for> stays, so clicking the label still reaches the trigger.
    expect(screen.getByText("Starts")).toHaveAttribute("for", trigger.id)
    expect(trigger).toHaveAccessibleName(/^Starts.*October 10.*2:30/)

    await user.click(trigger)
    expect(await screen.findByRole("grid")).toBeVisible()
    expect(screen.getByRole("combobox", { name: "Hour" })).toHaveAccessibleName(
      "Hour"
    )
    expect(
      screen.getByRole("combobox", { name: "Minute" })
    ).toHaveAccessibleName("Minute")

    await user.keyboard("{Escape}")
    await waitForNoRole("grid")
    expect(trigger).toHaveFocus()
  })

  it("describes the trigger with its error", () => {
    render(
      <FormDateTimePickerField
        value={null}
        onValueChange={() => {}}
        label="Starts"
        meta={{ errors: ["Pick a start time"] }}
      />
    )
    expect(screen.getByLabelText("Starts")).toHaveAccessibleDescription(
      "Pick a start time"
    )
  })

  it("renders a labelled trigger and field error", () => {
    render(
      <FormDateTimePickerField
        value={afternoon}
        onValueChange={() => {}}
        label="Starts"
        meta={{ errors: ["Required"] }}
      />
    )
    const trigger = screen.getByLabelText("Starts")
    expect(trigger).toHaveTextContent("October 10")
    expect(trigger).toHaveTextContent("2:30")
    expect(trigger).toHaveAttribute("aria-invalid", "true")
    expect(screen.getByRole("alert")).toHaveTextContent("Required")
    expect(trigger).toHaveClass("rounded-none")
    expectFormControlTrigger(trigger)
  })
})
