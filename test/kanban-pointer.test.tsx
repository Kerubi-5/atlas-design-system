import { fireEvent } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { KanbanBoard } from "../src/kanban.js"

import {
  kanbanBoard,
  layOutKanban,
  render,
  screen,
  slot,
  waitFor,
} from "./helpers.js"

/**
 * Real pointer events through the board's own dnd-kit sensor. jsdom has no
 * layout, so `under` stands in for what the browser finds below the pointer
 * and `layOutKanban` for where the cards are.
 */
type Card = { id: string; position: number; stage: string }

const items: Card[] = [
  { id: "a", position: 1, stage: "todo" },
  { id: "b", position: 2, stage: "todo" },
  { id: "c", position: 5, stage: "doing" },
  { id: "d", position: 3, stage: "todo" },
  { id: "e", position: 8, stage: "doing" },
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
        { id: "done", label: "Done" },
      ]}
      items={items}
      getColumnId={(card) => card.stage}
      renderCard={(card) => <span>card {card.id}</span>}
      {...handlers}
    />
  )
  layOutKanban()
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

const columnAt = (index: number) =>
  document.querySelectorAll('[data-slot="kanban-column"]')[index]!

/** Presses a card and moves past the 5px activation distance. */
async function startDrag(id = "a") {
  const body = textOf(id)
  fireEvent.pointerDown(body, pointer(40))
  fireEvent.pointerMove(body, pointer(60))
  await waitFor(() => expect(cardOf(id)).toHaveAttribute("data-dragging"))
  return body
}

/** Moves the dragged card to height `y`, over `target`. */
function moveTo(body: Element, target: Element, y: number) {
  under = [target]
  fireEvent.pointerMove(body, pointer(400, { clientY: y }))
}

async function drop(body: Element, y = 40) {
  fireEvent.pointerUp(body, pointer(400, { clientY: y }))
  await waitForDragEnd()
}

function waitForDragEnd() {
  return waitFor(() =>
    expect(
      document.querySelector('[data-slot="kanban-card"][data-dragging]')
    ).toBeNull()
  )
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

// To do: a (1), b (2), d (3). Doing: c (5), e (8). Done is empty. A column's
// first three cards have their midpoints at 120, 170, and 220.
describe("KanbanBoard drop position", () => {
  const todo = () => columnAt(0)
  const doing = () => columnAt(1)
  const done = () => columnAt(2)

  it.each([
    // Above a card's midpoint goes before it, below goes after it.
    ["down, below a card", "a", () => cardOf("b"), 180, "todo", 2, 3],
    ["down, above a card", "a", () => cardOf("d"), 210, "todo", 2, 3],
    ["down to the bottom", "a", () => cardOf("d"), 230, "todo", 3, undefined],
    ["up, above a card", "d", () => cardOf("b"), 160, "todo", 1, 2],
    ["up, below a card", "d", () => cardOf("a"), 130, "todo", 1, 2],
    ["up to the top", "d", () => cardOf("a"), 110, "todo", undefined, 1],
    ["to its column's empty space", "b", todo, 400, "todo", 3, undefined],
    ["across, above", "a", () => cardOf("c"), 110, "doing", undefined, 5],
    ["across, below", "a", () => cardOf("c"), 130, "doing", 5, 8],
    ["across, above the last", "a", () => cardOf("e"), 160, "doing", 5, 8],
    ["across, to the bottom", "a", () => cardOf("e"), 180, "doing", 8],
    ["across, between two cards", "a", doing, 145, "doing", 5, 8],
    ["across, to the empty space", "a", doing, 400, "doing", 8],
    ["across, to the header", "a", doing, 20, "doing", undefined, 5],
    ["to an empty column", "a", done, 145, "done"],
  ] as const)(
    "moves a card %s",
    async (_, id, target, y, column, beforePosition?, afterPosition?) => {
      const { onMove } = setup()
      const body = await startDrag(id)
      under = [target()]
      await drop(body, y)
      expect(onMove).toHaveBeenCalledExactlyOnceWith(
        items.find((item) => item.id === id),
        column,
        { beforePosition, afterPosition }
      )
    }
  )

  it.each([
    ["above the next card", "a", () => cardOf("b"), 160],
    ["below the previous card", "b", () => cardOf("a"), 130],
    // The dragged card is hidden, so its own slot reads as the column.
    ["on its own slot", "b", todo, 175],
    ["on the empty space when it is last", "d", todo, 400],
  ])("moves nothing on a drop %s", async (_, id, target, y) => {
    const { onMove } = setup()
    const body = await startDrag(id)
    under = [target()]
    await drop(body, y)
    expect(onMove).not.toHaveBeenCalled()
  })

  it("shows a line at the slot, until the drop", async () => {
    setup()
    const body = await startDrag()
    for (const [target, y, expected] of [
      [cardOf("b"), 180, ["ab|d", "ce", ""]],
      // Dropping here would change nothing.
      [cardOf("b"), 160, ["abd", "ce", ""]],
      [cardOf("d"), 230, ["abd|", "ce", ""]],
      [cardOf("c"), 110, ["abd", "|ce", ""]],
      // The empty column shows its own text and ring.
      [done(), 145, ["abd", "ce", ""]],
      [doing(), 400, ["abd", "ce|", ""]],
    ] as const) {
      moveTo(body, target, y)
      await waitFor(() => expect(kanbanBoard()).toEqual(expected))
    }
    await drop(body, 400)
    expect(kanbanBoard()).toEqual(["abd", "ce", ""])
  })

  it("keeps the line and the drop right when the cards scroll", async () => {
    const { onMove } = setup()
    const body = await startDrag()
    moveTo(body, cardOf("e"), 180)
    await waitFor(() => expect(kanbanBoard()).toEqual(["abd", "ce|", ""]))
    layOutKanban(150)
    fireEvent.scroll(doing())
    await waitFor(() => expect(kanbanBoard()).toEqual(["abd", "c|e", ""]))
    await drop(body, 180)
    expect(onMove).toHaveBeenCalledExactlyOnceWith(items[0], "doing", {
      beforePosition: 5,
      afterPosition: 8,
    })
  })

  it("removes the line on Escape, also when the page scrolls next", async () => {
    const { onMove } = setup()
    const body = await startDrag()
    moveTo(body, cardOf("e"), 180)
    await waitFor(() => expect(kanbanBoard()).toEqual(["abd", "ce|", ""]))
    fireEvent.keyDown(body, { key: "Escape" })
    await waitForDragEnd()
    fireEvent.scroll(window)
    expect(kanbanBoard()).toEqual(["abd", "ce", ""])
    expect(onMove).not.toHaveBeenCalled()
  })
})
