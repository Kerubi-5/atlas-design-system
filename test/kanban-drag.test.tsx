import { act, fireEvent } from "@testing-library/react"
import type { DragDropManager } from "@dnd-kit/react"
import type * as React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import type { KanbanBoardProps } from "../src/kanban.js"

import { render } from "./helpers.js"

/**
 * jsdom has no layout, so a real pointer drag cannot run. Capture the board's
 * dnd-kit handlers and call them with the events dnd-kit would send, on a
 * layout that `layOut` makes up.
 */
type Handler = (event: unknown, manager: unknown) => void
const captured: {
  manager?: DragDropManager | null
  onDragMove?: Handler
  onDragEnd?: Handler
  onDragOver?: (event: { preventDefault: () => void }) => void
  overlay?: (source: { id: string } | null) => React.ReactNode
} = {}

vi.mock("@dnd-kit/react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@dnd-kit/react")>()
  function CaptureManager() {
    captured.manager = actual.useDragDropManager()
    return null
  }
  return {
    ...actual,
    DragDropProvider: ({
      children,
      ...props
    }: React.ComponentProps<typeof actual.DragDropProvider>) => {
      captured.onDragMove = props.onDragMove as Handler
      captured.onDragEnd = props.onDragEnd as Handler
      captured.onDragOver = props.onDragOver as typeof captured.onDragOver
      return (
        <actual.DragDropProvider {...props}>
          <CaptureManager />
          {children}
        </actual.DragDropProvider>
      )
    },
    DragOverlay: ({ children }: { children: typeof captured.overlay }) => {
      captured.overlay = children
      return null
    },
  }
})

vi.mock("@dnd-kit/react/sortable", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@dnd-kit/react/sortable")>()
  return {
    ...actual,
    isSortable: (value: unknown) =>
      (value as { sortable?: boolean } | null)?.sortable === true,
  }
})

const { KanbanBoard } = await import("../src/kanban.js")

type Card = { id: string; position: number; stage: string }

const items: Card[] = [
  { id: "a", position: 1, stage: "todo" },
  { id: "b", position: 2, stage: "todo" },
  { id: "c", position: 3, stage: "todo" },
  { id: "x", position: 5, stage: "doing" },
  { id: "y", position: 8, stage: "doing" },
]

function setup(props: Partial<KanbanBoardProps<Card>> = {}) {
  const handlers = {
    onMove: vi.fn(),
    onComplete: vi.fn(),
    onDelete: vi.fn(),
  }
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
      {...props}
    />
  )
  layOut()
  return handlers
}

/**
 * Stack each column's cards 40px tall with a 10px gap, the first at `top`:
 * at 100, the midpoints are 120, 170, and 220.
 */
function layOut(top = 100) {
  for (const column of document.querySelectorAll(
    '[data-slot="kanban-column"]'
  )) {
    const cards = column.querySelectorAll('[data-slot="kanban-card"]')
    cards.forEach((card, index) => {
      card.getBoundingClientRect = () =>
        new DOMRect(0, top + index * 50, 200, 40)
    })
  }
}

/**
 * A dragged card as dnd-kit reports it. `index` stays the card's first index
 * for the whole drag, because the board leaves out OptimisticSortingPlugin.
 */
function card(id: string) {
  const item = items.find((next) => next.id === id)
  const stage = item?.stage ?? "todo"
  const index = items.filter((next) => next.stage === stage).indexOf(item!)
  return { sortable: true, id, group: stage, initialGroup: stage, index }
}

/** Release the pointer at height `y` over `target`. */
function end(source: unknown, target: unknown, y = 0, canceled = false) {
  act(() =>
    captured.onDragEnd!(
      {
        canceled,
        operation: { source, target },
        nativeEvent: { clientX: 0, clientY: y },
      },
      captured.manager
    )
  )
}

describe("KanbanBoard drops", () => {
  it.each([
    // Above a card's midpoint goes before it, below goes after it.
    ["a down past b", "a", "b", 180, "todo", 2, 3],
    ["a down to above c", "a", "c", 210, "todo", 2, 3],
    ["a down past c", "a", "c", 230, "todo", 3, undefined],
    ["c up to above b", "c", "b", 160, "todo", 1, 2],
    ["c up past a's midpoint", "c", "a", 130, "todo", 1, 2],
    ["c up to above a", "c", "a", 110, "todo", undefined, 1],
    ["b to the empty space below its column", "b", "todo", 400, "todo", 3],
    ["a above x", "a", "x", 110, "doing", undefined, 5],
    ["a below x", "a", "x", 130, "doing", 5, 8],
    ["a above y", "a", "y", 160, "doing", 5, 8],
    ["a below y", "a", "y", 180, "doing", 8, undefined],
    ["a between x and y", "a", "doing", 145, "doing", 5, 8],
    ["a to the empty space below a column", "a", "doing", 400, "doing", 8],
    ["a to a column's header", "a", "doing", 20, "doing", undefined, 5],
    ["a to an empty column", "a", "done", 145, "done"],
  ] as const)(
    "moves %s",
    (_, dragged, target, y, column, beforePosition?, afterPosition?) => {
      const { onMove } = setup()
      end(card(dragged), { id: target }, y)
      const item = items.find((next) => next.id === dragged)
      expect(onMove).toHaveBeenCalledExactlyOnceWith(item, column, {
        beforePosition,
        afterPosition,
      })
    }
  )

  it.each([
    ["above the next card", "a", "b", 160],
    ["below the previous card", "b", "a", 130],
    // The dragged card is hidden, so its own slot reads as the column.
    ["on its own slot", "b", "todo", 175],
    ["on the end when it is last", "c", "todo", 400],
  ])("changes nothing when a card drops %s", (_, dragged, target, y) => {
    const { onMove } = setup()
    end(card(dragged), { id: target }, y)
    expect(onMove).not.toHaveBeenCalled()
  })

  it("measures the cards on release, after any scrolling", () => {
    const { onMove } = setup()
    layOut(50)
    end(card("a"), { id: "y" }, 130)
    expect(onMove).toHaveBeenCalledExactlyOnceWith(items[0], "doing", {
      beforePosition: 8,
      afterPosition: undefined,
    })
  })

  it("sends rail drops to complete and delete", () => {
    const { onComplete, onDelete, onMove } = setup()
    end(card("a"), { id: "__kanban_complete__" })
    end(card("b"), { id: "__kanban_delete__" })
    expect(onComplete).toHaveBeenCalledWith("a")
    expect(onDelete).toHaveBeenCalledWith("b")
    expect(onMove).not.toHaveBeenCalled()
  })

  it("ignores cancelled drags, drops outside the board, and unknown sources", () => {
    const { onMove } = setup()
    end(card("a"), { id: "doing" }, 400, true)
    end(card("a"), null, 400)
    end(null, { id: "doing" }, 400)
    end({ id: "a" }, { id: "doing" }, 400)
    end(card("zzz"), { id: "doing" }, 400)
    end({ ...card("a"), initialGroup: null }, { id: "doing" }, 400)
    expect(onMove).not.toHaveBeenCalled()
  })

  it("keeps dnd-kit from moving cards during the drag", () => {
    setup()
    const preventDefault = vi.fn()
    captured.onDragOver!({ preventDefault })
    expect(preventDefault).toHaveBeenCalled()
  })

  it("draws the dragged card in the overlay with the card classes", () => {
    setup({ cardClassName: "shadow-none" })
    expect(captured.overlay!(null)).toBeNull()
    expect(captured.overlay!({ id: "missing" })).toBeNull()
    const { container } = render(<>{captured.overlay!({ id: "c" })}</>)
    const overlay = container.querySelector('[data-slot="kanban-drag-overlay"]')
    expect(overlay).toHaveTextContent("card c")
    expect(overlay).toHaveClass("shadow-none")
  })
})

describe("KanbanBoard drop indicator", () => {
  let under: Element[] = []

  beforeEach(() => {
    under = []
    document.elementsFromPoint = () => under
  })

  afterEach(() => {
    // jsdom has no such method; leave it that way for other tests.
    delete (document as Partial<Document>).elementsFromPoint
  })

  const element = (id: string) =>
    captured.manager!.registry.droppables.get(id)!.element!

  /** Move to height `y`, over `over` or, when it is null, nothing. */
  function move(dragged: string, over: string | null, y: number, target = "") {
    under = over ? [element(over)] : []
    const operation = {
      source: card(dragged),
      target: target ? { id: target } : null,
    }
    act(() =>
      captured.onDragMove!(
        { nativeEvent: { clientX: 0, clientY: y } },
        { registry: captured.manager!.registry, dragOperation: operation }
      )
    )
    return operation
  }

  /** Each column's cards in order, with "|" where the indicator is. */
  function board() {
    return [...document.querySelectorAll('[data-slot="kanban-column"]')].map(
      (column) =>
        [
          ...column.querySelectorAll(
            '[data-slot="kanban-card"], [data-slot="kanban-drop-indicator"]'
          ),
        ]
          .map((node) => node.textContent.replace("card ", "") || "|")
          .join("")
    )
  }

  it("shows the slot a release would use", () => {
    setup()
    expect(board()).toEqual(["abc", "xy", ""])
    move("a", "b", 180)
    expect(board()).toEqual(["ab|c", "xy", ""])
    move("a", "c", 230)
    expect(board()).toEqual(["abc|", "xy", ""])
    move("a", "x", 110)
    expect(board()).toEqual(["abc", "|xy", ""])
    move("a", "doing", 400)
    expect(board()).toEqual(["abc", "xy|", ""])
  })

  it("stays hidden where a release would not reorder", () => {
    setup()
    for (const [over, y, target] of [
      ["b", 160, "b"],
      ["todo", 125, "todo"],
      // The empty column shows its own text and ring.
      ["done", 125, "done"],
      // Zones are off outside a real drag, so only dnd-kit's target names it.
      [null, 600, "__kanban_complete__"],
      [null, 900, ""],
    ] as const) {
      move("a", "y", 180)
      expect(board()).toEqual(["abc", "xy|", ""])
      move("a", over, y, target)
      expect(board()).toEqual(["abc", "xy", ""])
    }
  })

  it("prefers the card under the pointer to the one dnd-kit reports", () => {
    setup()
    move("a", "x", 130, "c")
    expect(board()).toEqual(["abc", "x|y", ""])
    move("a", null, 230, "c")
    expect(board()).toEqual(["abc|", "xy", ""])
  })

  it("follows a new target and scrolling while the pointer is still", () => {
    setup()
    const operation = move("a", null, 180)
    expect(board()).toEqual(["abc", "xy", ""])
    operation.target = { id: "y" }
    act(() => captured.onDragOver!({ preventDefault: vi.fn() }))
    expect(board()).toEqual(["abc", "xy|", ""])
    layOut(150)
    fireEvent.scroll(document.querySelector('[data-slot="kanban-column"]')!)
    expect(board()).toEqual(["abc", "x|y", ""])
  })

  it.each([
    ["a drop", false],
    ["Escape", true],
  ])("goes away after %s, also when the page scrolls next", (_, canceled) => {
    setup()
    move("a", "y", 180)
    expect(board()).toEqual(["abc", "xy|", ""])
    end(card("a"), { id: "y" }, 180, canceled)
    expect(board()).toEqual(["abc", "xy", ""])
    fireEvent.scroll(window)
    expect(board()).toEqual(["abc", "xy", ""])
  })
})
