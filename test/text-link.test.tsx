import { describe, expect, it } from "vitest"

import { focusRing } from "../src/internal/styles.js"
import { TextLink } from "../src/text-link.js"

import { render, screen } from "./helpers.js"

describe("TextLink", () => {
  it("is an underlined brand-colored link with a solid focus ring", () => {
    render(<TextLink href="/terms">terms</TextLink>)
    const link = screen.getByRole("link", { name: "terms" })
    expect(link).toHaveAttribute("href", "/terms")
    expect(link).toHaveClass(
      "text-selected-foreground",
      "underline",
      ...focusRing.split(" ")
    )
  })

  it("styles the app's router link with asChild", () => {
    render(
      <TextLink asChild className="font-medium">
        <a href="/help" data-router="">
          help
        </a>
      </TextLink>
    )
    const link = screen.getByRole("link", { name: "help" })
    expect(link).toHaveAttribute("data-router")
    expect(link).toHaveAttribute("data-slot", "text-link")
    expect(link).toHaveClass("underline", "font-medium")
  })
})
