import { describe, expect, it, vi } from "vitest"

import { CodeBlock } from "../src/code-block.js"
import { focusRing } from "../src/internal/styles.js"

import {
  classes,
  createUser,
  render,
  screen,
  waitFor,
  withOverflow,
} from "./helpers.js"

function renderBlock(props: { multiline?: boolean; className?: string } = {}) {
  render(
    <CodeBlock aria-label="API token" {...props}>
      atlas_token
    </CodeBlock>
  )
  const content = screen.getByRole("group", { name: "API token" })
  return { content, box: content.parentElement! }
}

describe("CodeBlock", () => {
  it("shows a one-line value in a bordered mono box", () => {
    const { box, content } = renderBlock()
    expect(content).toHaveTextContent("atlas_token")
    expect(content.querySelector("code")).toBeInTheDocument()
    expect(box).toHaveClass("font-mono", "bg-muted", "border", "text-sm")
    expect(content).toHaveClass("overflow-auto", "px-3", "py-2")
  })

  it("sets a multi-line block in smaller type", () => {
    const { box, content } = renderBlock({ multiline: true })
    expect(box).toHaveClass("text-xs")
    expect(box).not.toHaveClass("text-sm")
    expect(content).toHaveClass("p-2")
  })

  it("takes the app's height limit on the root", () => {
    const { box } = renderBlock({ multiline: true, className: "max-h-48" })
    expect(box).toHaveAttribute("data-slot", "code-block")
    expect(classes(box).filter((name) => name.startsWith("max-h-"))).toEqual([
      "max-h-48",
    ])
  })

  it("stays out of the tab order when nothing overflows", () => {
    expect(renderBlock().content).not.toHaveAttribute("tabindex")
  })

  for (const side of ["width", "height"] as const) {
    it(`joins the tab order with a focus ring while its ${side} overflows`, async () => {
      await withOverflow(async () => {
        const { content } = renderBlock({ multiline: side === "height" })
        await waitFor(() => {
          expect(content).toHaveAttribute("tabindex", "0")
        })
        expect(content).toHaveClass(...focusRing.split(" "))
      }, side)
    })
  }
})

describe("CodeBlock copyable", () => {
  function renderCopyable() {
    const user = createUser()
    render(
      <CodeBlock aria-label="API token" copyable>
        atlas_token
      </CodeBlock>
    )
    return {
      user,
      button: screen.getByRole("button", { name: "Copy API token" }),
    }
  }

  it("has no button unless asked", () => {
    renderBlock()
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })

  it("copies the text, confirms it, then goes back", async () => {
    const { user, button } = renderCopyable()
    expect(screen.getByRole("status")).toBeEmptyDOMElement()

    await user.click(button)

    expect(await navigator.clipboard.readText()).toBe("atlas_token")
    expect(screen.getByRole("status")).toHaveTextContent("Copied")
    expect(button.querySelector(".lucide-check")).toBeInTheDocument()
    await waitFor(
      () => expect(screen.getByRole("status")).toBeEmptyDOMElement(),
      { timeout: 3000 }
    )
    expect(button.querySelector(".lucide-copy")).toBeInTheDocument()
  })

  it("copies from the keyboard and keeps the button name", async () => {
    const user = createUser()
    render(
      <CodeBlock aria-label="API token" copyable contentClassName="max-h-40">
        atlas_token
      </CodeBlock>
    )
    const button = screen.getByRole("button", { name: "Copy API token" })
    const content = screen.getByRole("group", { name: "API token" })
    expect(button).toHaveAttribute("type", "button")
    expect(content).toHaveClass("max-h-40")

    button.focus()
    await user.keyboard("{Enter}")
    expect(await navigator.clipboard.readText()).toBe("atlas_token")
    expect(screen.getByRole("status")).toHaveTextContent("Copied")
    expect(button).toHaveAccessibleName("Copy API token")

    await user.keyboard(" ")
    expect(await navigator.clipboard.readText()).toBe("atlas_token")
    expect(screen.getByRole("status")).toHaveTextContent("Copied")
  })

  it("copies a multiline block, including its line breaks", async () => {
    const user = createUser()
    const source = '{\n  "ok": true\n}'
    render(
      <CodeBlock aria-label="Payload" copyable multiline>
        {source}
      </CodeBlock>
    )
    await user.click(screen.getByRole("button", { name: "Copy Payload" }))
    expect(await navigator.clipboard.readText()).toBe(source)
    expect(screen.getByRole("group", { name: "Payload" })).toHaveClass("p-2")
  })

  it("says so when the browser refuses to copy", async () => {
    const { user, button } = renderCopyable()
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error())

    await user.click(button)

    expect(screen.getByRole("status")).toHaveTextContent("Could not copy")
    expect(button.querySelector(".lucide-x")).toBeInTheDocument()
  })
})
