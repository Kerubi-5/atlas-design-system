import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { FieldError, getFieldErrorMessage } from "../src/form/field-error.js"
import { FormMarkdownField } from "../src/form/markdown-field.js"
import { FormTextField } from "../src/form/text-field.js"
import { cn, onInputChange } from "../src/utils.js"

import { createUser, fakeTextField, render, screen } from "./helpers.js"

describe("portable forms", () => {
  it("preserves error messages and suppresses absent errors", () => {
    expect(getFieldErrorMessage("Required")).toBe("Required")
    expect(getFieldErrorMessage({ message: "Invalid" })).toBe("Invalid")
    expect(getFieldErrorMessage(undefined)).toBeUndefined()
    expect(
      renderToStaticMarkup(<FieldError message={{ message: "Required" }} />)
    ).toContain('role="alert"')
    expect(renderToStaticMarkup(<FieldError />)).toBe("")
  })

  it("keeps field labels, values, invalid state, and multiline behavior", () => {
    const field = fakeTextField("title", "Draft", ["Required"])
    const html = renderToStaticMarkup(
      <FormTextField field={field} label="Title" />
    )
    const id = /<label[^>]* for="([^"]+)"/.exec(html)?.[1]
    expect(id).toBeTruthy()
    expect(html).toContain(`id="${id}"`)
    expect(html).toContain('value="Draft"')
    expect(html).toContain('aria-invalid="true"')
    expect(html).toContain('role="alert"')
    const multiline = renderToStaticMarkup(
      <FormTextField
        field={field}
        label="Title"
        multiline
        rows={5}
        showError={false}
      />
    )
    expect(multiline).toContain("<textarea")
    expect(multiline).toContain('rows="5"')
    expect(multiline).not.toContain('aria-invalid="true"')
    expect(multiline).not.toContain('role="alert"')
  })

  it("gives two forms that share a field name distinct ids, so each label reaches its own input", async () => {
    const user = createUser()
    render(
      <>
        <form aria-label="Log in">
          <FormTextField
            field={fakeTextField("email", "")}
            label="Login email"
            description="The address you signed up with"
          />
        </form>
        <form aria-label="Sign up">
          <FormTextField
            field={fakeTextField("email", "", ["Enter an email address"])}
            label="Sign-up email"
          />
        </form>
      </>
    )
    const login = screen.getByLabelText("Login email")
    const signup = screen.getByLabelText("Sign-up email")
    expect(login.id).not.toBe(signup.id)

    await user.click(screen.getByText("Sign-up email"))
    expect(signup).toHaveFocus()
    await user.click(screen.getByText("Login email"))
    expect(login).toHaveFocus()

    // Hint and error text stay with their own field.
    expect(login).toHaveAccessibleDescription("The address you signed up with")
    expect(signup).toHaveAccessibleDescription("Enter an email address")
  })

  it("toggles markdown write and preview", async () => {
    const field = fakeTextField("notes", "## Hello", ["Required"])
    const user = createUser()
    render(<FormMarkdownField field={field} label="Notes" />)

    expect(screen.getByLabelText("Notes")).toHaveValue("## Hello")
    expect(screen.getByRole("alert")).toHaveTextContent("Required")
    expect(
      screen.getByRole("radiogroup", { name: "Notes mode" })
    ).toBeInTheDocument()

    await user.click(screen.getByRole("radio", { name: "Preview" }))
    // The renderer loads on first preview, so the heading arrives async.
    expect(
      await screen.findByRole("heading", { name: "Hello" })
    ).toBeInTheDocument()
    expect(screen.queryByLabelText("Notes")).not.toBeInTheDocument()
  })

  it("drops the label's for in preview, when the textarea is not rendered", async () => {
    const user = createUser()
    render(
      <FormMarkdownField field={fakeTextField("notes", "")} label="Notes" />
    )
    const label = screen.getByText("Notes")
    const { id } = screen.getByLabelText("Notes")
    expect(label).toHaveAttribute("for", id)

    await user.click(screen.getByRole("radio", { name: "Preview" }))
    expect(label).not.toHaveAttribute("for")
    expect(document.getElementById(id)).toBeNull()
  })

  it("keeps utility class precedence and controlled input values", () => {
    expect(cn("px-2", false && "hidden", "px-4")).toBe("px-4")
    let value = ""
    onInputChange((next) => {
      value = next
    })({ target: { value: "Changed" } } as React.ChangeEvent<HTMLInputElement>)
    expect(value).toBe("Changed")
  })

  it("keeps text-micro as a font size next to semantic text colors", () => {
    expect(cn("text-xs", "text-micro")).toBe("text-micro")
    expect(cn("text-micro", "text-foreground")).toBe(
      "text-micro text-foreground"
    )
    expect(cn("text-micro", "text-muted-foreground")).toBe(
      "text-micro text-muted-foreground"
    )
    // A later real size replaces micro, and a later micro replaces that size.
    expect(cn("text-micro", "text-sm")).toBe("text-sm")
    expect(cn("text-sm", "text-micro")).toBe("text-micro")
  })
})

/**
 * WCAG 1.3.1 / 3.3.1: the error text, and the text field's hint, are the
 * control's description (`aria-describedby`), not only text next to it.
 */
describe("form field descriptions", () => {
  it("describes a text field with its error", () => {
    render(
      <FormTextField
        field={fakeTextField("email", "", ["Enter an email address"])}
        label="Email"
      />
    )
    const input = screen.getByLabelText("Email")
    expect(input).toHaveAttribute("aria-invalid", "true")
    expect(input).toHaveAccessibleDescription("Enter an email address")
  })

  it("describes a text field with its hint, then its error", () => {
    const { rerender } = render(
      <FormTextField
        field={fakeTextField("referrer", "")}
        label="Referrer"
        description="Who sent this lead to you"
      />
    )
    const input = screen.getByLabelText("Referrer")
    expect(input).toHaveAccessibleDescription("Who sent this lead to you")

    rerender(
      <FormTextField
        field={fakeTextField("referrer", "", ["Add a referrer"])}
        label="Referrer"
        description="Who sent this lead to you"
      />
    )
    expect(input).toHaveAccessibleDescription(
      "Who sent this lead to you Add a referrer"
    )
  })

  it("leaves a valid text field without a description", () => {
    render(<FormTextField field={fakeTextField("title", "")} label="Title" />)
    expect(screen.getByLabelText("Title")).not.toHaveAttribute(
      "aria-describedby"
    )
  })

  it("places the hint under the control, then the error", () => {
    render(
      <FormTextField
        field={fakeTextField("saves", "0", ["Enter a number"])}
        label="Saves per month"
        description="In today's money; assumes savings rise with inflation."
      />
    )
    const field = document.querySelector('[data-slot="form-field"]')
    expect(field).toBeTruthy()
    const parts = [...field!.children].map(
      (el) => el.getAttribute("data-slot") ?? el.tagName.toLowerCase()
    )
    expect(parts).toEqual([
      "label",
      "input",
      "form-field-description",
      "form-field-error",
    ])
    const input = screen.getByLabelText("Saves per month")
    expect(input).toHaveAttribute(
      "aria-describedby",
      `${input.id}-description ${input.id}-error`
    )
  })

  it("describes the markdown textarea with its error", () => {
    render(
      <FormMarkdownField
        field={fakeTextField("notes", "", ["Add notes"])}
        label="Notes"
      />
    )
    expect(screen.getByLabelText("Notes")).toHaveAccessibleDescription(
      "Add notes"
    )
  })
})

function markdownField(value: string, errors: string[] = []) {
  return fakeTextField("notes", value, errors)
}

describe("FormMarkdownField", () => {
  it("forwards typing and blur to the field api", async () => {
    const user = createUser()
    const field = markdownField("")
    render(<FormMarkdownField field={field} label="Notes" />)
    const box = screen.getByLabelText("Notes")
    expect(box).toHaveAttribute("placeholder", "Markdown supported")
    expect(box).toHaveAttribute("rows", "5")
    await user.type(box, "a")
    await user.tab()
    expect(field.handleChange).toHaveBeenCalledWith("a")
    expect(field.handleBlur).toHaveBeenCalled()
  })

  it("shows an empty-preview message for blank content", async () => {
    const user = createUser()
    render(<FormMarkdownField field={markdownField("   ")} label="Notes" />)
    await user.click(screen.getByRole("radio", { name: "Preview" }))
    expect(screen.getByText("Nothing to preview")).toBeInTheDocument()
  })

  it("stays in its mode when the active toggle is pressed again", async () => {
    const user = createUser()
    render(<FormMarkdownField field={markdownField("Hi")} label="Notes" />)
    await user.click(screen.getByRole("radio", { name: "Write" }))
    expect(screen.getByLabelText("Notes")).toBeInTheDocument()
  })

  it("hides errors and invalid state when showError is false", () => {
    render(
      <FormMarkdownField
        field={markdownField("", ["Required"])}
        label="Notes"
        placeholder="Write here"
        rows={3}
        showError={false}
      />
    )
    const box = screen.getByLabelText("Notes")
    expect(box).toHaveAttribute("rows", "3")
    expect(box).not.toHaveAttribute("aria-invalid")
    expect(screen.queryByRole("alert")).toBeNull()
  })
})

describe("visible required marker", () => {
  it("marks required text and markdown fields and keeps native required", () => {
    render(
      <>
        <FormTextField
          field={fakeTextField("email", "")}
          label="Email"
          required
        />
        <FormMarkdownField
          field={fakeTextField("body", "")}
          label="Body"
          required
        />
        <FormTextField field={fakeTextField("nick", "")} label="Nickname" />
      </>
    )
    expect(
      document.querySelectorAll('[data-slot="label-required"]')
    ).toHaveLength(2)
    expect(screen.getByRole("textbox", { name: "Email" })).toBeRequired()
    expect(screen.getByRole("textbox", { name: "Body" })).toBeRequired()
    expect(screen.getByRole("textbox", { name: "Nickname" })).not.toBeRequired()
  })
})
