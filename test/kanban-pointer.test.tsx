import { fireEvent } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { KanbanBoard } from "../src/kanban.js"

import { render, screen, slot, waitFor } from "./helpers.js"

/**
 * Real pointer events through the board's own dnd-kit sensor. jsdom has no
 * layout, so `under` stands in for what the browser finds below the pointer.
 */
type Card = { id: string; position: number; stage: string }

const items: Card[] = [
  { id: "a", position: 1, stage: "todo" },
  { id: "b", position: 2, stage: "todo" },
  { id: "c", position: 5, stage: "doing" },
]

let under: Element[] = []

beforeEach(() => {
  under = []
  document.elementsFromPoint = () => under
})

afterEach(() => {
  // jsdom has no such method; leave it that way for other tests.
  delete (document as Partial<Document>).elementsFromPoint
})

function setup() {
  const handlers = { onMove: vi.fn(), onComplete: vi.fn() }
  render(
    <KanbanBoard
      columns={[
        { id: "todo", label: "To do" },
        { id: "doing", label: "Doing" },
      ]}
      items={items}
      getColumnId={(card) => card.stage}
      renderCard={(card) => <span>card {card.id}</span>}
      {...handlers}
    />
  )
  return handlers
}

function pointer(x: number, init: PointerEventInit = {}): PointerEventInit {
  return {
    pointerId: 1,
    pointerType: "mouse",
    isPrimary: true,
    button: 0,
    bubbles: true,
    cancelable: true,
    clientX: x,
    clientY: 40,
    ...init,
  }
}

/** The card's text on the board, not in the dragged copy. */
const textOf = (id: string) =>
  screen
    .getAllByText(`card ${id}`)
    .find((element) => element.closest('[data-slot="kanban-card"]'))!

const cardOf = (id: string) => textOf(id).closest('[data-slot="kanban-card"]')!

const columnOf = (id: string) =>
  cardOf(id).closest('[data-slot="kanban-column"]')!

/** Presses card a and moves past the 5px activation distance. */
async function startDrag() {
  const body = textOf("a")
  fireEvent.pointerDown(body, pointer(40))
  fireEvent.pointerMove(body, pointer(60))
  await waitFor(() => expect(cardOf("a")).toHaveAttribute("data-dragging"))
  return body
}

async function drop(body: Element) {
  fireEvent.pointerUp(body, pointer(400))
  await waitForDragEnd()
}

function waitForDragEnd() {
  return waitFor(() => expect(cardOf("a")).not.toHaveAttribute("data-dragging"))
}

describe("KanbanBoard pointer drags", () => {
  it("drops the card on the column under the pointer", async () => {
    const { onMove } = setup()
    const body = await startDrag()
    under = [columnOf("c")]
    await drop(body)
    expect(onMove).toHaveBeenCalledTimes(1)
    expect(onMove.mock.calls[0]!.slice(0, 2)).toEqual([items[0], "doing"])
  })

  it("finds the target from content inside it, past the dragged copy", async () => {
    const { onMove } = setup()
    const body = await startDrag()
    const overlay = slot("kanban-drag-overlay")
    expect(overlay.closest("[data-dnd-overlay]")).not.toBeNull()
    under = [overlay, textOf("c")]
    await drop(body)
    expect(onMove).toHaveBeenCalledTimes(1)
    expect(onMove.mock.calls[0]!.slice(0, 2)).toEqual([items[0], "doing"])
  })

  it("sends a drop on the finish zone to onComplete", async () => {
    const { onComplete, onMove } = setup()
    const body = await startDrag()
    under = [slot("kanban-action-zone")]
    await drop(body)
    expect(onComplete).toHaveBeenCalledExactlyOnceWith("a")
    expect(onMove).not.toHaveBeenCalled()
  })

  it("keeps dragging when another finger lifts", async () => {
    const { onMove } = setup()
    const body = await startDrag()
    under = [columnOf("c")]
    // On window, so only the board's own drop listener sees it.
    fireEvent.pointerUp(window, pointer(400, { pointerId: 2 }))
    expect(onMove).not.toHaveBeenCalled()
    expect(cardOf("a")).toHaveAttribute("data-dragging")
    await drop(body)
    expect(onMove).toHaveBeenCalledTimes(1)
  })

  it("moves nothing after Escape, even on a later release", async () => {
    const { onMove } = setup()
    const body = await startDrag()
    fireEvent.keyDown(body, { key: "Escape" })
    await waitForDragEnd()
    under = [columnOf("c")]
    fireEvent.pointerUp(body, pointer(400))
    expect(onMove).not.toHaveBeenCalled()
  })

  it("ignores a press on the actions menu, and still drags from the card", async () => {
    const { onMove } = setup()
    const menu = screen.getAllByRole("button", { name: "Card actions" })[0]!
    under = [columnOf("c")]
    fireEvent.pointerDown(menu, pointer(40))
    fireEvent.pointerMove(menu, pointer(80))
    fireEvent.pointerUp(menu, pointer(400))
    const body = await startDrag()
    await drop(body)
    // One move: the card's own drag, not the press on the menu.
    expect(onMove).toHaveBeenCalledTimes(1)
  })
})
