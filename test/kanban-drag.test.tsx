import { act } from "@testing-library/react"
import type { DragDropManager } from "@dnd-kit/react"
import type * as React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import type { KanbanBoardProps } from "../src/kanban.js"

import { kanbanBoard, layOutKanban, render } from "./helpers.js"

/**
 * Drops and targets that a pointer drag in jsdom cannot produce (those are in
 * kanban-pointer.test.tsx). Capture the board's dnd-kit handlers and call them
 * with the events dnd-kit would send.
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
  layOutKanban()
  return handlers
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
  it("moves a card with the positions of its new neighbours", () => {
    const { onMove } = setup()
    end(card("a"), { id: "x" }, 130)
    expect(onMove).toHaveBeenLastCalledWith(items[0], "doing", {
      beforePosition: 5,
      afterPosition: 8,
    })
    end(card("c"), { id: "a" }, 110)
    expect(onMove).toHaveBeenLastCalledWith(items[2], "todo", {
      beforePosition: undefined,
      afterPosition: 1,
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

  it("stays hidden over a zone or outside the board", () => {
    setup()
    for (const target of ["__kanban_complete__", ""]) {
      move("a", "y", 180)
      expect(kanbanBoard()).toEqual(["abc", "xy|", ""])
      move("a", null, 600, target)
      expect(kanbanBoard()).toEqual(["abc", "xy", ""])
    }
  })

  it("prefers the card under the pointer to the one dnd-kit reports", () => {
    setup()
    move("a", "x", 130, "c")
    expect(kanbanBoard()).toEqual(["abc", "x|y", ""])
    move("a", null, 230, "c")
    expect(kanbanBoard()).toEqual(["abc|", "xy", ""])
  })

  it("follows a new target while the pointer is still", () => {
    setup()
    const operation = move("a", null, 180)
    expect(kanbanBoard()).toEqual(["abc", "xy", ""])
    operation.target = { id: "y" }
    act(() => captured.onDragOver!({ preventDefault: vi.fn() }))
    expect(kanbanBoard()).toEqual(["abc", "xy|", ""])
  })
})
