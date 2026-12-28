import { describe, expect, it, vi } from "vitest"

import { selectedState } from "../src/internal/styles.js"
import { Toggle, toggleVariants } from "../src/toggle.js"
import { ToggleGroup, ToggleGroupItem } from "../src/toggle-group.js"

import { createUser, render, screen } from "./helpers.js"

/** Selected wash, text, and border must apply for every Radix selection attr. */
const selectedChrome = [
  "data-on:bg-selected",
  "data-on:text-selected-foreground",
  "data-on:border-selected-foreground",
  "aria-pressed:bg-selected",
  "aria-pressed:text-selected-foreground",
  "aria-pressed:border-selected-foreground",
  "aria-checked:bg-selected",
  "aria-checked:text-selected-foreground",
  "aria-checked:border-selected-foreground",
] as const

function expectSelectedChrome(className: string) {
  const tokens = className.split(/\s+/)
  for (const token of selectedChrome) {
    expect(tokens).toContain(token)
  }
}

describe("Toggle", () => {
  it("styles the selected state from data-state, aria-pressed, and aria-checked", () => {
    expectSelectedChrome(selectedState.toggle)
    expectSelectedChrome(toggleVariants())
    expect(toggleVariants()).toContain("hover:border-selected-foreground")
    expect(toggleVariants()).toContain("hover:bg-selected")
    expect(toggleVariants()).toContain("focus-visible:border-ring")
    expect(toggleVariants()).toContain("focus-visible:ring-ring")
    expect(toggleVariants()).not.toContain("hover:bg-muted")
  })

  it("toggles pressed state with pointer and keyboard", async () => {
    const user = createUser()
    render(<Toggle aria-label="Bold">B</Toggle>)

    const toggle = screen.getByRole("button", { name: "Bold" })
    expect(toggle).toHaveAttribute("aria-pressed", "false")
    expectSelectedChrome(toggle.className)
    expect(toggle).toHaveClass("hover:bg-selected")
    expect(toggle.className.split(/\s+/)).toContain(
      "hover:text-selected-foreground"
    )
    expect(toggle).not.toHaveClass("hover:bg-muted")

    await user.click(toggle)
    expect(toggle).toHaveAttribute("aria-pressed", "true")
    expect(toggle).toHaveAttribute("data-state", "on")

    await user.click(toggle)
    expect(toggle).toHaveAttribute("aria-pressed", "false")

    toggle.focus()
    await user.keyboard(" ")
    expect(toggle).toHaveAttribute("aria-pressed", "true")

    await user.keyboard("{Enter}")
    expect(toggle).toHaveAttribute("aria-pressed", "false")
  })
})

/** A single-choice Day / Week / Month group with Day on. */
function RangeGroup() {
  return (
    <ToggleGroup type="single" defaultValue="day" aria-label="Range">
      <ToggleGroupItem value="day">Day</ToggleGroupItem>
      <ToggleGroupItem value="week">Week</ToggleGroupItem>
      <ToggleGroupItem value="month">Month</ToggleGroupItem>
    </ToggleGroup>
  )
}

describe("ToggleGroup", () => {
  it("keeps its spacing when given a style", () => {
    render(
      <ToggleGroup type="single" spacing={0} style={{ marginTop: 8 }}>
        <ToggleGroupItem value="day">Day</ToggleGroupItem>
      </ToggleGroup>
    )
    const { style } = screen.getByRole("radiogroup")
    expect(style.getPropertyValue("--gap")).toBe("0")
    expect(style.marginTop).toBe("8px")
  })

  it("keeps a single selection", async () => {
    const user = createUser()
    render(<RangeGroup />)

    const day = screen.getByRole("radio", { name: "Day" })
    const week = screen.getByRole("radio", { name: "Week" })
    expect(day).toHaveAttribute("data-state", "on")
    expect(day).toHaveAttribute("aria-checked", "true")
    expect(day).not.toHaveAttribute("aria-pressed")
    expectSelectedChrome(day.className)
    expect(week).toHaveAttribute("data-state", "off")

    await user.click(week)
    expect(week).toHaveAttribute("data-state", "on")
    expect(week).toHaveAttribute("aria-checked", "true")
    expect(day).toHaveAttribute("data-state", "off")
  })

  it("allows multiple items to stay pressed", async () => {
    const user = createUser()
    render(
      <ToggleGroup type="multiple" aria-label="Style">
        <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
        <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
      </ToggleGroup>
    )

    const bold = screen.getByRole("button", { name: "Bold" })
    const italic = screen.getByRole("button", { name: "Italic" })

    await user.click(bold)
    await user.click(italic)

    expect(bold).toHaveAttribute("data-state", "on")
    expect(italic).toHaveAttribute("data-state", "on")
    expect(bold).toHaveAttribute("aria-pressed", "true")
    expect(italic).toHaveAttribute("aria-pressed", "true")
    expectSelectedChrome(bold.className)
    expectSelectedChrome(italic.className)
  })

  it("selects as arrow keys move focus, like the radios it announces", async () => {
    const user = createUser()
    render(<RangeGroup />)

    const day = screen.getByRole("radio", { name: "Day" })
    const week = screen.getByRole("radio", { name: "Week" })
    const month = screen.getByRole("radio", { name: "Month" })

    day.focus()
    await user.keyboard("{ArrowRight}")
    expect(week).toHaveFocus()
    expect(week).toHaveAttribute("aria-checked", "true")
    expect(day).toHaveAttribute("aria-checked", "false")

    await user.keyboard("{ArrowRight}")
    expect(month).toHaveFocus()
    expect(month).toHaveAttribute("aria-checked", "true")
    expect(week).toHaveAttribute("aria-checked", "false")

    await user.keyboard("{ArrowLeft}")
    expect(week).toHaveFocus()
    expect(week).toHaveAttribute("aria-checked", "true")

    // Focus wraps from the last item to the first, and selects it too.
    await user.keyboard("{ArrowRight}{ArrowRight}")
    expect(day).toHaveFocus()
    expect(day).toHaveAttribute("aria-checked", "true")
  })

  it("reports each arrow selection once, and nothing for Tab or a click on the selected item", async () => {
    const user = createUser()
    const onValueChange = vi.fn()
    render(
      <ToggleGroup
        type="single"
        aria-label="Range"
        onValueChange={onValueChange}
      >
        <ToggleGroupItem value="day">Day</ToggleGroupItem>
        <ToggleGroupItem value="week">Week</ToggleGroupItem>
      </ToggleGroup>
    )

    await user.tab()
    expect(screen.getByRole("radio", { name: "Day" })).toHaveFocus()
    expect(onValueChange).not.toHaveBeenCalled()

    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("radio", { name: "Week" })).toHaveFocus()
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenLastCalledWith("week")

    // Clicking the other item still selects it once, not twice.
    await user.click(screen.getByRole("radio", { name: "Day" }))
    expect(onValueChange).toHaveBeenCalledTimes(2)
    expect(onValueChange).toHaveBeenLastCalledWith("day")
  })

  it("moves focus between multiple-choice items without pressing them", async () => {
    const user = createUser()
    render(
      <ToggleGroup type="multiple" aria-label="Style">
        <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
        <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
      </ToggleGroup>
    )

    const bold = screen.getByRole("button", { name: "Bold" })
    const italic = screen.getByRole("button", { name: "Italic" })
    bold.focus()
    await user.keyboard("{ArrowRight}")
    expect(italic).toHaveFocus()
    expect(italic).toHaveAttribute("aria-pressed", "false")
    expect(bold).toHaveAttribute("aria-pressed", "false")
  })
})
