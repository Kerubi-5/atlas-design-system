import { describe, expect, it } from "vitest"

import { Button } from "../src/button.js"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "../src/dialog.js"
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "../src/popover.js"

import {
  createUser,
  findPopoverContent,
  render,
  screen,
  waitFor,
  waitForNoRole,
} from "./helpers.js"

function focusIsInside(container: Element | null) {
  return Boolean(
    container &&
    document.activeElement &&
    container.contains(document.activeElement)
  )
}

describe("Popover", () => {
  it("opens, moves focus in, and returns it to the trigger on close", async () => {
    const user = createUser()
    render(
      <Popover>
        <PopoverTrigger asChild>
          <Button type="button">Open filters</Button>
        </PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Filters</PopoverTitle>
          <PopoverDescription>Limit the table.</PopoverDescription>
          <button type="button">Apply</button>
        </PopoverContent>
      </Popover>
    )

    const trigger = screen.getByRole("button", { name: "Open filters" })
    expect(trigger.querySelector("button")).toBeNull()

    await user.click(trigger)
    const content = await findPopoverContent()

    expect(screen.getByText("Limit the table.")).toBeVisible()
    await waitFor(() => {
      expect(focusIsInside(content)).toBe(true)
    })

    await user.keyboard("{Escape}")
    await waitFor(() => {
      expect(
        document.querySelector("[data-slot=popover-content]")
      ).not.toBeInTheDocument()
    })
    expect(trigger).toHaveFocus()
  })

  it("uses the child as the trigger when asChild is set", async () => {
    const user = createUser()
    render(
      <Popover>
        <PopoverTrigger asChild>
          <button type="button">Custom trigger</button>
        </PopoverTrigger>
        <PopoverContent>Panel</PopoverContent>
      </Popover>
    )

    const trigger = screen.getByRole("button", { name: "Custom trigger" })
    expect(trigger.tagName).toBe("BUTTON")
    expect(trigger.querySelector("button")).toBeNull()

    await user.click(trigger)
    expect(await screen.findByText("Panel")).toBeVisible()
  })

  it("opens from the keyboard and shows the title in the header", async () => {
    const user = createUser()
    render(
      <Popover>
        <PopoverAnchor>Anchor</PopoverAnchor>
        <PopoverTrigger asChild>
          <Button type="button">Open filters</Button>
        </PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>Filters</PopoverTitle>
            <PopoverDescription>Limit the table.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    )

    expect(
      document.querySelector("[data-slot=popover-anchor]")
    ).toHaveTextContent("Anchor")
    const trigger = screen.getByRole("button", { name: "Open filters" })
    trigger.focus()
    await user.keyboard("{Enter}")

    const dialog = await screen.findByRole("dialog")
    expect(
      screen.getByRole("heading", { level: 2, name: "Filters" })
    ).toBeVisible()
    expect(
      dialog.querySelector("[data-slot=popover-header]")
    ).toHaveTextContent("Filters")
    expect(screen.getByText("Limit the table.")).toBeVisible()
  })

  // Known failure: PopoverTitle is a plain heading. Unlike DialogTitle, it
  // does not set aria-labelledby, so the dialog has no accessible name.
  // InfoTip works around this by labelling PopoverContent itself.
  it.fails("names the dialog from PopoverTitle", async () => {
    const user = createUser()
    render(
      <Popover>
        <PopoverTrigger asChild>
          <Button type="button">Open filters</Button>
        </PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>Filters</PopoverTitle>
            <PopoverDescription>Limit the table.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    )
    await user.click(screen.getByRole("button", { name: "Open filters" }))
    expect(await screen.findByRole("dialog")).toHaveAccessibleName("Filters")
  })
})

describe("Dialog", () => {
  it("opens, moves focus in, and returns it to the trigger on close", async () => {
    const user = createUser()
    render(
      <Dialog>
        <DialogTrigger asChild>
          <Button type="button">Open dialog</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Archive</DialogTitle>
          <DialogDescription>This cannot be undone.</DialogDescription>
        </DialogContent>
      </Dialog>
    )

    const trigger = screen.getByRole("button", { name: "Open dialog" })
    await user.click(trigger)

    const dialog = await screen.findByRole("dialog")
    expect(dialog).toHaveAccessibleName("Archive")
    expect(screen.getByText("This cannot be undone.")).toBeVisible()
    await waitFor(() => {
      expect(focusIsInside(dialog)).toBe(true)
    })

    await user.keyboard("{Escape}")
    await waitForNoRole("dialog")
    expect(trigger).toHaveFocus()
  })

  it("uses the child as the trigger when asChild is set", async () => {
    const user = createUser()
    render(
      <Dialog>
        <DialogTrigger asChild>
          <button type="button">Custom dialog trigger</button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Details</DialogTitle>
          <DialogDescription>More information.</DialogDescription>
        </DialogContent>
      </Dialog>
    )

    const trigger = screen.getByRole("button", {
      name: "Custom dialog trigger",
    })
    expect(trigger.querySelector("button")).toBeNull()

    await user.click(trigger)
    expect(await screen.findByRole("dialog")).toHaveAccessibleName("Details")
  })
})
