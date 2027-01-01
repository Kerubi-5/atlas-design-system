import { useState } from "react"
import { describe, expect, it } from "vitest"

import { Label } from "../src/label.js"
import { Textarea } from "../src/textarea.js"

import { createUser, render, screen } from "./helpers.js"

describe("Textarea", () => {
  it("is a labelled field that accepts typing and reports invalid", async () => {
    const user = createUser()
    render(
      <>
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" aria-invalid aria-describedby="notes-error" />
        <p id="notes-error">Add a note</p>
      </>
    )

    const field = screen.getByRole("textbox", { name: "Notes" })
    expect(field.tagName).toBe("TEXTAREA")
    expect(field).toHaveAttribute("data-slot", "textarea")
    expect(field).toHaveAttribute("aria-invalid", "true")
    expect(field).toHaveAccessibleDescription("Add a note")
    expect(field).toHaveClass("min-h-16", "resize-none", "rounded-none")

    await user.click(field)
    await user.keyboard("Hello")
    expect(field).toHaveValue("Hello")
  })

  it("keeps typed text when controlled", async () => {
    function Field() {
      const [value, setValue] = useState("")
      return (
        <Textarea
          aria-label="Notes"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      )
    }
    const user = createUser()
    render(<Field />)
    const field = screen.getByRole("textbox", { name: "Notes" })
    await user.type(field, "hello world")
    expect(field).toHaveValue("hello world")
  })

  it("keeps typed text when uncontrolled", async () => {
    const user = createUser()
    render(<Textarea aria-label="Notes" />)
    const field = screen.getByRole("textbox", { name: "Notes" })
    await user.type(field, "hello world")
    expect(field).toHaveValue("hello world")
  })

  it("does not accept typing while disabled", async () => {
    const user = createUser()
    render(<Textarea aria-label="Notes" disabled defaultValue="Keep" />)
    const field = screen.getByRole("textbox", { name: "Notes" })
    expect(field).toBeDisabled()
    await user.click(field)
    await user.keyboard("x")
    expect(field).toHaveValue("Keep")
  })
})
