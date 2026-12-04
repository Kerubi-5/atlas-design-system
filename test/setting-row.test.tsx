import { describe, expect, it } from "vitest"

import { SettingRow, settingRowDescriptionId } from "../src/setting-row.js"

import { createUser, render, screen, slot } from "./helpers.js"

describe("SettingRow", () => {
  it("labels the control in sentence case and describes it", async () => {
    const user = createUser()
    render(
      <SettingRow
        htmlFor="digest"
        title="Weekly digest"
        description="Email a summary every Monday."
        control={
          <input
            id="digest"
            type="checkbox"
            aria-describedby={settingRowDescriptionId("digest")}
          />
        }
      />
    )

    const control = screen.getByLabelText("Weekly digest")
    expect(control).toHaveAccessibleDescription("Email a summary every Monday.")
    expect(settingRowDescriptionId("digest")).toBe("digest-description")
    const title = screen.getByText("Weekly digest")
    expect(title).toHaveAttribute("data-slot", "label")
    expect(title).toHaveAttribute("data-variant", "plain")
    expect(title).toHaveClass("tracking-normal", "normal-case", "font-medium")
    expect(title).not.toHaveClass("uppercase")
    expect(screen.getByText("Email a summary every Monday.")).toHaveAttribute(
      "id",
      "digest-description"
    )

    await user.click(title)
    expect(control).toBeChecked()
  })

  it("gives the control its natural width from sm and full width below", () => {
    render(
      <SettingRow
        htmlFor="digest"
        title="Weekly digest"
        description="Email a summary every Monday."
        control={<input id="digest" className="w-full min-w-0" />}
      />
    )
    const row = slot("setting-row")
    expect(row.firstElementChild).toHaveClass(
      "flex-col",
      "sm:flex-row",
      "sm:items-center",
      "sm:justify-between"
    )
    const controlSlot = slot("setting-row-control")
    expect(controlSlot).toHaveClass(
      "w-full",
      "max-w-full",
      "min-w-0",
      "sm:w-max",
      "sm:min-w-max",
      "sm:shrink-0"
    )
    expect(controlSlot).not.toHaveClass("sm:w-auto")
    const control = screen.getByLabelText("Weekly digest")
    expect(control).toHaveClass("w-full", "min-w-0")
    expect(control).not.toHaveClass("sm:w-max", "sm:min-w-max")
    expect(controlSlot).toContainElement(control)
  })

  it("uses children as the control when control is omitted", () => {
    render(
      <SettingRow htmlFor="theme" title="Theme" description="Light or dark.">
        <select id="theme">
          <option>System</option>
        </select>
      </SettingRow>
    )
    expect(slot("setting-row-control")).toContainElement(
      screen.getByLabelText("Theme")
    )
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })

  it("keeps extra children under the row when control is set", () => {
    render(
      <SettingRow
        htmlFor="access"
        title="Calendar"
        description="Read and write events."
        control={<select id="access" />}
      >
        <button type="button">Choose actions</button>
      </SettingRow>
    )
    expect(slot("setting-row-control")).toContainElement(
      screen.getByLabelText("Calendar")
    )
    expect(
      screen.getByRole("button", { name: "Choose actions" })
    ).toBeInTheDocument()
    expect(slot("setting-row-control")).not.toContainElement(
      screen.getByRole("button", { name: "Choose actions" })
    )
  })

  it("leaves out the description and control slot when they are empty", () => {
    render(<SettingRow htmlFor="solo" title="Name only" />)
    expect(
      document.querySelector("[data-slot=setting-row-description]")
    ).not.toBeInTheDocument()
    expect(
      document.querySelector("[data-slot=setting-row-control]")
    ).not.toBeInTheDocument()
    expect(screen.getByText("Name only")).toHaveAttribute("for", "solo")
  })
})
