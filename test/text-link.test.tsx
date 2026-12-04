import { describe, expect, it } from "vitest"

import { focusRing } from "../src/internal/styles.js"
import { TextLink } from "../src/text-link.js"

import { createUser, render, screen } from "./helpers.js"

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
    expect(link.querySelector("a")).toBeNull()
  })

  it("is a keyboard link and forwards target, rel, and aria-current", async () => {
    const user = createUser()
    render(
      <>
        <TextLink href="/terms" target="_blank" rel="noreferrer">
          terms
        </TextLink>
        <TextLink href="/privacy" aria-current="page">
          privacy
        </TextLink>
      </>
    )

    const terms = screen.getByRole("link", { name: "terms" })
    expect(terms).toHaveAttribute("target", "_blank")
    expect(terms).toHaveAttribute("rel", "noreferrer")
    await user.tab()
    expect(terms).toHaveFocus()

    const privacy = screen.getByRole("link", { name: "privacy" })
    expect(privacy).toHaveAttribute("aria-current", "page")
    await user.tab()
    expect(privacy).toHaveFocus()
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })
})
