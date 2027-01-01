import { useState } from "react"
import { describe, expect, it } from "vitest"

import { Badge } from "../src/badge.js"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../src/card.js"
import { FieldLabel } from "../src/field.js"
import { Input } from "../src/input.js"
import { Label } from "../src/label.js"

import {
  CardContentPx0Story,
  FlexColumnCardsStory,
  FlushEdgeLabelStory,
} from "../stories/card-layout.js"

import { createUser, render, screen } from "./helpers.js"

describe("Badge", () => {
  it("keeps text-micro over controlText's text-xs", () => {
    render(<Badge>Default</Badge>)
    const names = screen.getByText("Default").className.split(/\s+/)
    expect(names).toContain("text-micro")
    expect(names).not.toContain("text-xs")
    expect(names).toContain("text-foreground")
  })

  it("exposes variant and tone styling", () => {
    const { rerender } = render(<Badge>Default</Badge>)
    expect(screen.getByText("Default")).toHaveAttribute(
      "data-variant",
      "default"
    )

    rerender(
      <Badge variant="soft" tone="success">
        Paid
      </Badge>
    )
    const paid = screen.getByText("Paid")
    expect(paid).toHaveAttribute("data-variant", "soft")
    expect(paid.className).toMatch(/bg-success\/15/)
    expect(paid.className).toMatch(/text-success/)
    // 1.2.2 typography: 12px, medium, sentence case, normal tracking.
    for (const token of [
      "text-xs",
      "font-medium",
      "tracking-normal",
      "normal-case",
    ]) {
      expect(paid.className.split(/\s+/)).toContain(token)
    }
    expect(paid.className.split(/\s+/)).not.toContain("uppercase")
    // Soft is 12px sentence case. `text-micro` must not survive beside `text-xs`.
    expect(paid.className.split(/\s+/)).not.toContain("text-micro")

    rerender(
      <Badge variant="soft" tone="warning">
        Due
      </Badge>
    )
    expect(screen.getByText("Due").className).toMatch(/text-warning/)

    rerender(
      <Badge variant="soft" tone="destructive">
        Failed
      </Badge>
    )
    expect(screen.getByText("Failed").className).toMatch(/text-destructive/)

    rerender(<Badge variant="secondary">Quiet</Badge>)
    expect(screen.getByText("Quiet")).toHaveAttribute(
      "data-variant",
      "secondary"
    )
    expect(screen.getByText("Quiet").className).toMatch(/text-muted-foreground/)
  })

  it("styles a link and keeps a single element when asChild is set", async () => {
    const user = createUser()
    render(
      <Badge asChild variant="link">
        <a href="/billing">Billing</a>
      </Badge>
    )
    const link = screen.getByRole("link", { name: "Billing" })
    expect(link.tagName).toBe("A")
    expect(link.querySelector("a")).toBeNull()
    expect(link).toHaveAttribute("href", "/billing")
    expect(link).toHaveAttribute("data-slot", "badge")
    expect(link).toHaveAttribute("data-variant", "link")
    await user.tab()
    expect(link).toHaveFocus()
  })
})

describe("Input and Label", () => {
  it("associates the label and forwards invalid state", () => {
    render(
      <>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          aria-invalid
          placeholder="name@example.com"
        />
      </>
    )

    const field = screen.getByLabelText("Email")
    expect(field).toHaveAttribute("data-slot", "input")
    expect(field).toHaveAttribute("type", "email")
    expect(field).toHaveAttribute("aria-invalid", "true")
    expect(field).toHaveAttribute("placeholder", "name@example.com")
    expect(field.className).toMatch(/rounded-none/)
    expect(screen.getByText("Email")).toHaveAttribute("data-slot", "label")
  })

  it("keeps typed text when controlled", async () => {
    function Field() {
      const [value, setValue] = useState("")
      return (
        <Input
          aria-label="Title"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      )
    }
    const user = createUser()
    render(<Field />)
    const field = screen.getByRole("textbox", { name: "Title" })
    await user.type(field, "hello world")
    expect(field).toHaveValue("hello world")
  })

  it("keeps typed text when uncontrolled", async () => {
    const user = createUser()
    render(<Input aria-label="Title" />)
    const field = screen.getByRole("textbox", { name: "Title" })
    await user.type(field, "hello world")
    expect(field).toHaveValue("hello world")
  })

  it("marks a required Label without changing its name", () => {
    render(
      <>
        <Label htmlFor="email" required>
          Email
        </Label>
        <input id="email" required />
      </>
    )
    const marker = document.querySelector('[data-slot="label-required"]')
    expect(marker).toHaveTextContent("*")
    expect(marker).toHaveAttribute("aria-hidden", "true")
    expect(screen.getByRole("textbox")).toHaveAccessibleName("Email")
  })

  it("leaves optional labels unmarked and styles the marker by className", () => {
    render(
      <>
        <Label>Optional</Label>
        <FieldLabel required requiredClassName="text-primary">
          Name
        </FieldLabel>
      </>
    )
    const markers = document.querySelectorAll('[data-slot="label-required"]')
    expect(markers).toHaveLength(1)
    expect(markers[0]).toHaveClass("text-primary")
  })

  it("keeps the default label uppercase and a plain label sentence case", () => {
    const { rerender } = render(<Label>Email</Label>)
    const label = screen.getByText("Email")
    expect(label).toHaveAttribute("data-variant", "default")
    expect(label).toHaveClass("uppercase", "tracking-wide")

    rerender(<Label variant="plain">Weekly digest</Label>)
    const plain = screen.getByText("Weekly digest")
    expect(plain).toHaveAttribute("data-variant", "plain")
    expect(plain).toHaveClass(
      "text-sm",
      "font-medium",
      "tracking-normal",
      "normal-case"
    )
    expect(plain).not.toHaveClass("uppercase")
  })
})

describe("Card", () => {
  it("names a card only when its role can have a name", () => {
    const { rerender } = render(
      <Card aria-label="Budget" aria-labelledby="budget-title">
        Body
      </Card>
    )
    const card = screen.getByText("Body")
    expect(card).not.toHaveAttribute("aria-label")
    expect(card).not.toHaveAttribute("aria-labelledby")
    rerender(
      <Card role="region" aria-label="Budget">
        Body
      </Card>
    )
    expect(screen.getByRole("region", { name: "Budget" })).toBe(card)
    rerender(
      <Card role="main" aria-labelledby="budget-title">
        <h1 id="budget-title">Budget</h1>
      </Card>
    )
    expect(screen.getByRole("main", { name: "Budget" })).toBe(card)
    for (const role of ["group", "article"]) {
      rerender(
        <Card role={role} aria-label="Budget">
          Body
        </Card>
      )
      expect(screen.getByRole(role, { name: "Budget" })).toBe(card)
    }
    for (const role of ["generic", "none", "presentation"]) {
      rerender(
        <Card role={role} aria-label="Budget">
          Body
        </Card>
      )
      expect(card).not.toHaveAttribute("aria-label")
    }
  })

  it("renders composed sections and size or flush attributes", () => {
    const { rerender } = render(
      <Card>
        <CardHeader>
          <CardTitle as="h1">Budget</CardTitle>
          <CardDescription>October export</CardDescription>
        </CardHeader>
        <CardContent>Body</CardContent>
      </Card>
    )

    const card = screen.getByText("Budget").closest("[data-slot=card]")
    expect(card).toHaveAttribute("data-size", "default")
    expect(screen.getByRole("heading", { name: "Budget" })).toHaveAttribute(
      "data-slot",
      "card-title"
    )
    expect(screen.getByText("October export")).toHaveAttribute(
      "data-slot",
      "card-description"
    )

    rerender(
      <Card size="sm" flush>
        <CardContent>Flush</CardContent>
      </Card>
    )
    const flush = screen.getByText("Flush").closest("[data-slot=card]")
    expect(flush).toHaveAttribute("data-size", "sm")
    expect(flush).toHaveAttribute("data-phone-padding", "default")
    expect(flush?.className ?? "").toMatch(/\[--card-p:0px\]/)
    expect(flush?.className ?? "").not.toMatch(/max-sm:\[--card-p:/)
    expect(flush).toHaveClass("min-h-min", "min-w-0", "shrink-0")
    expect(flush).not.toHaveClass("overflow-hidden")
    expect(flush?.className ?? "").toMatch(/has-\[>img\]:overflow-hidden/)
    expect(flush?.className ?? "").not.toMatch(/py-\(--card-p\)/)
  })

  it("does not shrink below content in a bounded flex column", () => {
    render(<FlexColumnCardsStory />)
    const cards = document.querySelectorAll("[data-slot=card]")
    expect(cards).toHaveLength(2)
    for (const card of cards) {
      expect(card).toHaveClass("min-h-min", "min-w-0", "shrink-0")
      expect(card).not.toHaveClass("overflow-hidden")
    }
    expect(screen.getByText(/must not collapse/)).toBeInTheDocument()
  })

  it("does not clip a flush child on the bottom edge", () => {
    render(<FlushEdgeLabelStory />)
    const label = screen.getByText("11 PM")
    const card = label.closest("[data-slot=card]")
    expect(label).toHaveAttribute("data-slot", "calendar-hour-label")
    expect(card).not.toHaveClass("overflow-hidden")
    expect(card?.className ?? "").toMatch(/has-\[>img\]:overflow-hidden/)
    const banner = document.querySelector("[data-slot=card] > img")
    expect(banner?.closest("[data-slot=card]")?.className ?? "").toMatch(
      /has-\[>img\]:overflow-hidden/
    )
  })

  it("lets CardContent px-0 override padding without an important class", () => {
    render(<CardContentPx0Story />)
    const content = screen.getByText("Full-bleed body")
    expect(content).toHaveAttribute("data-slot", "card-content")
    expect(content).toHaveClass("px-0")
    expect(content.className).not.toMatch(/px-\(--card-p\)/)
    expect(content).not.toHaveClass("!px-0")
  })

  // Found in the 1.0 audit; failed before its fix.
  it("lets CardTitle be a section heading", () => {
    render(
      <Card>
        <CardTitle as="h2">Spending</CardTitle>
      </Card>
    )
    expect(
      screen.getByRole("heading", { level: 2, name: "Spending" })
    ).toBeInTheDocument()
  })

  it("keeps size padding at every width unless phone padding is sm", () => {
    const { rerender } = render(<Card>Body</Card>)
    const card = screen.getByText("Body")
    expect(card).toHaveAttribute("data-phone-padding", "default")
    expect(card.className).toMatch(/\[--card-p:--spacing\(8\)\]/)
    expect(card.className).not.toMatch(/max-sm:\[--card-p:/)

    rerender(
      <Card phonePadding="sm" size="default">
        Body
      </Card>
    )
    expect(card).toHaveAttribute("data-phone-padding", "sm")
    expect(card.className).toMatch(/\[--card-p:--spacing\(8\)\]/)
    expect(card.className).toMatch(/max-sm:\[--card-p:--spacing\(5\)\]/)

    rerender(
      <Card phonePadding="sm" flush>
        Body
      </Card>
    )
    expect(card).toHaveAttribute("data-phone-padding", "sm")
    expect(card.className).toMatch(/\[--card-p:0px\]/)
    expect(card.className).not.toMatch(/max-sm:\[--card-p:/)
  })

  it("keeps the default title tracked uppercase and a plain title sentence case", () => {
    const { rerender } = render(<CardTitle>Profile</CardTitle>)
    const title = screen.getByText("Profile")
    expect(title).toHaveAttribute("data-variant", "default")
    expect(title).toHaveClass("uppercase", "tracking-wider", "font-semibold")

    rerender(<CardTitle variant="plain">Spending this month</CardTitle>)
    const plain = screen.getByText("Spending this month")
    expect(plain).toHaveAttribute("data-variant", "plain")
    expect(plain).toHaveClass("font-medium", "tracking-normal", "normal-case")
    expect(plain).not.toHaveClass("uppercase")
  })
})
