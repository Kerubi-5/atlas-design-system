import { describe, expect, it } from "vitest"

import { CodeBlock } from "../src/code-block.js"
import { focusRing } from "../src/internal/styles.js"

import { classes, render, screen, waitFor, withOverflow } from "./helpers.js"

function renderBlock(props: { multiline?: boolean; className?: string } = {}) {
  render(
    <CodeBlock aria-label="API token" {...props}>
      atlas_token
    </CodeBlock>
  )
  return screen.getByRole("group", { name: "API token" })
}

describe("CodeBlock", () => {
  it("shows a one-line value in a bordered mono box", () => {
    const block = renderBlock()
    expect(block).toHaveTextContent("atlas_token")
    expect(block.querySelector("code")).toBeInTheDocument()
    expect(block).toHaveClass(
      "font-mono",
      "bg-muted",
      "border",
      "overflow-auto",
      "px-3",
      "py-2",
      "text-sm"
    )
  })

  it("sets a multi-line block in smaller type", () => {
    const block = renderBlock({ multiline: true })
    expect(block).toHaveClass("text-xs", "p-2")
    expect(block).not.toHaveClass("text-sm")
  })

  it("takes the app's height limit on the root", () => {
    const block = renderBlock({ multiline: true, className: "max-h-48" })
    expect(block).toHaveClass("max-h-48")
    expect(classes(block).filter((name) => name.startsWith("max-h-"))).toEqual([
      "max-h-48",
    ])
  })

  it("stays out of the tab order when nothing overflows", () => {
    expect(renderBlock()).not.toHaveAttribute("tabindex")
  })

  for (const side of ["width", "height"] as const) {
    it(`joins the tab order with a focus ring while its ${side} overflows`, async () => {
      await withOverflow(async () => {
        const block = renderBlock({ multiline: side === "height" })
        await waitFor(() => {
          expect(block).toHaveAttribute("tabindex", "0")
        })
        expect(block).toHaveClass(...focusRing.split(" "))
      }, side)
    })
  }
})
