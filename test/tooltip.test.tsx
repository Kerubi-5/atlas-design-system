import { describe, expect, it } from "vitest"

import { Button } from "../src/button.js"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../src/tooltip.js"

import { createUser, render, screen, waitForNoRole } from "./helpers.js"

describe("Tooltip", () => {
  it("opens on keyboard focus and describes the trigger", async () => {
    const user = createUser()
    render(
      <Tooltip>
        <TooltipTrigger asChild>
          <Button type="button" aria-label="Edit">
            E
          </Button>
        </TooltipTrigger>
        <TooltipContent>Edit order</TooltipContent>
      </Tooltip>
    )

    await user.tab()
    const tooltip = await screen.findByRole("tooltip")
    expect(tooltip).toHaveTextContent("Edit order")
    expect(screen.getByRole("button", { name: "Edit" })).toHaveAttribute(
      "aria-describedby",
      tooltip.id
    )

    await user.keyboard("{Escape}")
    await waitForNoRole("tooltip")
  })

  it("is a small rounded dark bubble with an arrow, on every side", async () => {
    for (const side of ["top", "right", "bottom", "left"] as const) {
      const { unmount } = render(
        <Tooltip open>
          <TooltipTrigger>Search</TooltipTrigger>
          <TooltipContent side={side}>Open quick switcher</TooltipContent>
        </Tooltip>
      )
      await screen.findByRole("tooltip")
      const bubble = document.querySelector("[data-slot=tooltip-content]")!
      // The one exception to the kit's square corners (DESIGN_RULES.md).
      expect(bubble).toHaveClass("rounded-sm", "px-2", "py-1")
      expect(bubble).not.toHaveClass("rounded-none")
      // Dark in both themes: inverted on a light page, a lifted grey with a
      // hairline ring on a dark page.
      expect(bubble).toHaveClass(
        "bg-foreground",
        "text-background",
        "dark:bg-muted",
        "dark:text-foreground",
        "dark:ring-1",
        "dark:ring-border"
      )
      expect(bubble).toHaveAttribute("data-side", side)

      const arrow = bubble.querySelector("[data-slot=tooltip-arrow]")!
      expect(arrow).not.toBeNull()
      expect(arrow).toHaveAttribute("width", "12")
      expect(arrow).toHaveAttribute("height", "6")
      expect(arrow.getAttribute("class")!.split(/\s+/)).toEqual(
        expect.arrayContaining(["fill-foreground", "dark:fill-muted"])
      )
      unmount()
    }
  })

  it("opens on hover without delay unless an app provider sets one", async () => {
    const user = createUser()
    const { unmount } = render(
      <Tooltip>
        <TooltipTrigger>Save</TooltipTrigger>
        <TooltipContent>Save draft</TooltipContent>
      </Tooltip>
    )
    await user.hover(screen.getByRole("button", { name: "Save" }))
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Save draft")
    unmount()

    render(
      <TooltipProvider delayDuration={5000}>
        <Tooltip>
          <TooltipTrigger>Save</TooltipTrigger>
          <TooltipContent>Save draft</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
    await user.hover(screen.getByRole("button", { name: "Save" }))
    // Well under the 5s delay the app asked for.
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
  })
})
