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

  it("names the dialog from PopoverTitle", async () => {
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
    const dialog = await screen.findByRole("dialog")
    const title = screen.getByRole("heading", { level: 2, name: "Filters" })
    expect(dialog).toHaveAccessibleName("Filters")
    expect(title.id).not.toBe("")
    expect(dialog).toHaveAttribute("aria-labelledby", title.id)
  })

  it("uses the id passed to PopoverTitle", async () => {
    const user = createUser()
    render(
      <Popover>
        <PopoverTrigger asChild>
          <Button type="button">Open filters</Button>
        </PopoverTrigger>
        <PopoverContent>
          <PopoverTitle id="filters-heading">Filters</PopoverTitle>
        </PopoverContent>
      </Popover>
    )
    await user.click(screen.getByRole("button", { name: "Open filters" }))
    const dialog = await screen.findByRole("dialog")
    expect(screen.getByRole("heading", { name: "Filters" })).toHaveAttribute(
      "id",
      "filters-heading"
    )
    expect(dialog).toHaveAttribute("aria-labelledby", "filters-heading")
    expect(dialog).toHaveAccessibleName("Filters")
  })

  it("renders PopoverTitle on its own as a heading", () => {
    render(<PopoverTitle>Filters</PopoverTitle>)
    const title = screen.getByRole("heading", { level: 2, name: "Filters" })
    expect(title).toBeVisible()
    expect(title.id).not.toBe("")
  })

  it("does not name the dialog when PopoverTitle is absent", async () => {
    const user = createUser()
    render(
      <Popover>
        <PopoverTrigger asChild>
          <Button type="button">Open panel</Button>
        </PopoverTrigger>
        <PopoverContent>
          <h2>Not a title</h2>
          <p>Panel body</p>
        </PopoverContent>
      </Popover>
    )
    await user.click(screen.getByRole("button", { name: "Open panel" }))
    const dialog = await screen.findByRole("dialog")
    expect(dialog).not.toHaveAccessibleName()
    expect(dialog).not.toHaveAttribute("aria-label")
    expect(dialog).not.toHaveAttribute("aria-labelledby")
  })

  it("keeps an explicit aria-label on the content", async () => {
    const user = createUser()
    render(
      <Popover>
        <PopoverTrigger asChild>
          <Button type="button">Open filters</Button>
        </PopoverTrigger>
        <PopoverContent aria-label="Filter panel">
          <PopoverTitle>Filters</PopoverTitle>
        </PopoverContent>
      </Popover>
    )
    await user.click(screen.getByRole("button", { name: "Open filters" }))
    const dialog = await screen.findByRole("dialog")
    expect(dialog).toHaveAttribute("aria-label", "Filter panel")
    expect(dialog).not.toHaveAttribute("aria-labelledby")
    expect(dialog).toHaveAccessibleName("Filter panel")
  })

  it("keeps an explicit aria-labelledby on the content", async () => {
    const user = createUser()
    render(
      <>
        <h2 id="external-label">Saved view</h2>
        <Popover>
          <PopoverTrigger asChild>
            <Button type="button">Open filters</Button>
          </PopoverTrigger>
          <PopoverContent aria-labelledby="external-label">
            <PopoverTitle>Filters</PopoverTitle>
          </PopoverContent>
        </Popover>
      </>
    )
    await user.click(screen.getByRole("button", { name: "Open filters" }))
    const dialog = await screen.findByRole("dialog")
    expect(dialog).toHaveAttribute("aria-labelledby", "external-label")
    expect(dialog).toHaveAccessibleName("Saved view")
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
