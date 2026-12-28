import { describe, expect, it } from "vitest"

import { Button, quietButtonInteraction } from "../src/button.js"
import {
  ButtonDisabledVariantsStory,
  ButtonVariantsStory,
  OutlineOnSelectedStory,
  QuietButtonHoverStory,
} from "../stories/button-hover.js"

import { classes, render, screen } from "./helpers.js"

describe("Button quiet hover", () => {
  it("uses brand purple chrome instead of a muted grey fill", () => {
    for (const token of [
      "hover:border-selected-foreground",
      "hover:bg-selected",
      "hover:text-selected-foreground",
      "focus-visible:text-selected-foreground",
    ]) {
      expect(quietButtonInteraction.split(/\s+/)).toContain(token)
    }
    expect(quietButtonInteraction.split(/\s+/)).not.toContain("hover:bg-muted")

    render(<ButtonVariantsStory />)

    const outline = screen.getByRole("button", { name: "outline" })
    const ghost = screen.getByRole("button", { name: "ghost" })
    const clear = screen.getByRole("button", { name: "Clear selection" })

    for (const button of [outline, ghost, clear]) {
      expect(button).toHaveClass("hover:bg-selected")
      expect(button.className.split(/\s+/)).toContain(
        "hover:text-selected-foreground"
      )
      expect(button.className.split(/\s+/)).toContain(
        "hover:border-selected-foreground"
      )
      // Focus is the shared solid ring, not a translucent glow (WCAG 1.4.11).
      expect(button).toHaveClass("focus-visible:ring-ring")
      expect(button).not.toHaveClass("hover:bg-muted")
    }

    const filled = screen.getByRole("button", { name: "default" })
    expect(filled).toHaveClass("hover:bg-primary/80")
    expect(filled).not.toHaveClass("hover:bg-selected")
  })

  it("keeps outline readable on a selected wash", () => {
    render(<OutlineOnSelectedStory />)
    const clear = screen.getByRole("button", { name: "Clear selection" })
    expect(clear).toHaveAttribute("data-variant", "outline")
    expect(clear).toHaveClass("hover:bg-selected")
    expect(clear).not.toHaveClass("hover:bg-muted")
    expect(clear.closest(".bg-selected")).toBeTruthy()
  })

  it("documents the hover chrome with a static story", () => {
    render(<QuietButtonHoverStory />)
    const hovered = screen.getByRole("button", { name: "Clear selection" })
    expect(hovered).toHaveClass(
      "border-ring",
      "bg-selected",
      "text-selected-foreground",
      "ring-ring"
    )
  })
})

describe("Button disabled", () => {
  const filled = ["default", "secondary", "destructive"] as const
  const quiet = ["outline", "ghost", "link"] as const

  it("keeps filled variants opaque on a muted surface with readable text", () => {
    render(<ButtonDisabledVariantsStory />)
    for (const variant of filled) {
      const tokens = classes(screen.getByRole("button", { name: variant }))
      expect(tokens).toContain("disabled:pointer-events-none")
      expect(tokens).toContain("disabled:bg-muted")
      expect(tokens).toContain("disabled:text-muted-foreground")
      expect(tokens).toContain("disabled:opacity-100")
      expect(tokens).toContain("dark:disabled:bg-muted")
      expect(tokens).toContain("dark:disabled:text-muted-foreground")
      expect(tokens).not.toContain("disabled:opacity-50")
    }
  })

  it("still dims outline, ghost, and link with the shared disabled state", () => {
    for (const variant of quiet) {
      const { unmount } = render(
        <Button variant={variant} disabled>
          {variant}
        </Button>
      )
      const tokens = classes(screen.getByRole("button", { name: variant }))
      expect(tokens).toContain("disabled:opacity-50")
      expect(tokens).toContain("disabled:pointer-events-none")
      expect(tokens).not.toContain("disabled:bg-muted")
      expect(tokens).not.toContain("disabled:opacity-100")
      unmount()
    }
  })
})

describe("Button pending", () => {
  it("disables the button, marks it busy, and keeps the label", () => {
    render(<Button pending>Save</Button>)
    const button = screen.getByRole("button", { name: /^Loading ?Save$/ })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute("aria-busy", "true")
    expect(button).toHaveTextContent("Save")
    expect(button.firstElementChild).toHaveAttribute("data-slot", "spinner")
  })

  it("is an ordinary button when not pending", () => {
    render(<Button pending={false}>Save</Button>)
    const button = screen.getByRole("button", { name: "Save" })
    expect(button).toBeEnabled()
    expect(button).not.toHaveAttribute("aria-busy")
    expect(button.querySelector("[data-slot=spinner]")).toBeNull()
  })

  it("stays disabled when disabled and not pending", () => {
    render(
      <Button disabled pending={false}>
        Save
      </Button>
    )
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled()
  })
})
