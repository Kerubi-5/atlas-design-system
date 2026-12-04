import { describe, expect, it } from "vitest"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../src/accordion.js"

import { createUser, render, screen } from "./helpers.js"

describe("Accordion", () => {
  it("expands and collapses a section from its trigger", async () => {
    const user = createUser()
    render(
      <Accordion type="single" collapsible>
        <AccordionItem value="a">
          <AccordionTrigger>When do exports run?</AccordionTrigger>
          <AccordionContent>Every night.</AccordionContent>
        </AccordionItem>
      </Accordion>
    )

    const trigger = screen.getByRole("button", { name: "When do exports run?" })
    expect(trigger).toHaveAttribute("aria-expanded", "false")
    await user.click(trigger)
    expect(trigger).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByRole("region")).toHaveTextContent("Every night.")

    await user.click(trigger)
    expect(trigger).toHaveAttribute("aria-expanded", "false")
  })

  it("moves between headings with the arrow keys and toggles with the keyboard", async () => {
    const user = createUser()
    render(
      <Accordion type="single" collapsible>
        <AccordionItem value="a">
          <AccordionTrigger>When do exports run?</AccordionTrigger>
          <AccordionContent>Every night.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="b">
          <AccordionTrigger>Who can download them?</AccordionTrigger>
          <AccordionContent>Admins.</AccordionContent>
        </AccordionItem>
      </Accordion>
    )

    const first = screen.getByRole("button", { name: "When do exports run?" })
    const second = screen.getByRole("button", {
      name: "Who can download them?",
    })
    expect(first.closest("h3")).not.toBeNull()
    expect(first).toHaveAttribute("aria-expanded", "false")

    first.focus()
    await user.keyboard("{Enter}")
    expect(first).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByRole("region")).toHaveTextContent("Every night.")

    await user.keyboard("{ArrowDown}")
    expect(second).toHaveFocus()
    await user.keyboard("{ArrowUp}")
    expect(first).toHaveFocus()

    await user.keyboard(" ")
    expect(first).toHaveAttribute("aria-expanded", "false")
  })
})
