import {
  Accessibility,
  AutoScroller,
  Feedback,
  PointerActivationConstraints,
  PointerSensor,
  defaultPreset,
} from "@dnd-kit/dom"
import { fireEvent } from "@testing-library/react"
import {
  OptimisticSortingPlugin,
  SortableKeyboardPlugin,
} from "@dnd-kit/dom/sortable"
import { createRef, useState } from "react"
import { describe, expect, it, vi } from "vitest"

import {
  buildKanbanGroups,
  resolveKanbanDrop,
} from "../src/internal/kanban-layout.js"
import {
  cardSensors,
  configureCardSortablePlugins,
  configureKanbanPlugins,
} from "../src/internal/kanban-plugins.js"
import {
  KanbanBoard,
  type KanbanBoardProps,
  KanbanSkeleton,
} from "../src/kanban.js"

import { classes, createUser, render, screen, slot, within } from "./helpers.js"

type Card = { id: string; position: number; title: string; stage: string }

const columns = [
  { id: "todo", label: "To do", color: "#888" },
  { id: "doing", label: "Doing", badge: "$1,200" },
  { id: "done", label: "Done", emptyLabel: "Nothing finished" },
]

const cards: Card[] = [
  { id: "a", position: 1, title: "Write spec", stage: "todo" },
  { id: "b", position: 2, title: "Review spec", stage: "todo" },
  { id: "c", position: 1, title: "Ship it", stage: "doing" },
]

function getColumnId(card: Card) {
  return card.stage
}

function renderCard(card: Card) {
  return <span>{card.title}</span>
}

/**
 * Primary mouse pointer payload. dnd-kit ignores non-primary or non-button-0
 * pointerdown, so tests that drive the sensor must send this shape.
 */
function pointer(init: PointerEventInit): PointerEventInit {
  return {
    pointerType: "mouse",
    pointerId: 1,
    isPrimary: true,
    button: 0,
    buttons: 1,
    ...init,
  }
}

/** dnd-kit keeps Distance/Delay options on the constraint instance. */
function constraintOptions(constraint: unknown) {
  return (constraint as { options: { value: number; tolerance?: number } })
    .options
}

function renderBoard(props: Partial<KanbanBoardProps<Card>> = {}) {
  return render(
    <KanbanBoard
      columns={columns}
      items={cards}
      getColumnId={getColumnId}
      onMove={vi.fn()}
      renderCard={renderCard}
      {...props}
    />
  )
}

describe("KanbanBoard", () => {
  it("renders the column badge at text-micro, not a hardcoded size", () => {
    renderBoard()
    const badge = screen.getByText("$1,200")
    expect(badge).toHaveClass("text-micro", "font-medium")
    expect(badge).not.toHaveClass("text-xs")
    expect(badge.className).not.toMatch(/text-\[(?:10px|0\.625rem)\]/)
  })

  it.each([
    [0, "Move down", "todo", 2, undefined],
    [1, "Move up", "todo", undefined, 1],
    [0, "Move to Doing", "doing", 1, undefined],
    [0, "Move to Done", "done", undefined, undefined],
  ] as const)(
    "moves card %i with %s without dragging",
    async (index, command, column, beforePosition, afterPosition) => {
      const user = createUser()
      const onMove = vi.fn()
      const onCardClick = vi.fn()
      renderBoard({ onMove, onCardClick })
      await user.click(
        screen.getAllByRole("button", { name: "Card actions" })[index]!
      )
      await user.click(screen.getByRole("menuitem", { name: command }))
      expect(onMove).toHaveBeenCalledExactlyOnceWith(cards[index], column, {
        beforePosition,
        afterPosition,
      })
      expect(onCardClick).not.toHaveBeenCalled()
    }
  )

  it("disables reordering at column boundaries and omits the current column", async () => {
    const user = createUser()
    renderBoard()
    await user.click(
      screen.getAllByRole("button", { name: "Card actions" })[0]!
    )
    expect(screen.getByRole("menuitem", { name: "Move up" })).toHaveAttribute(
      "aria-disabled",
      "true"
    )
    expect(
      screen.queryByRole("menuitem", { name: "Move to To do" })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole("menuitem", { name: "Finish" })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole("menuitem", { name: "Remove" })
    ).not.toBeInTheDocument()
    await user.keyboard("{Escape}")
    await user.click(
      screen.getAllByRole("button", { name: "Card actions" })[1]!
    )
    expect(screen.getByRole("menuitem", { name: "Move down" })).toHaveAttribute(
      "aria-disabled",
      "true"
    )
  })

  it.each([
    ["Mark done", "onComplete"],
    ["Archive", "onDelete"],
  ] as const)("offers %s outside a drag", async (label, callback) => {
    const user = createUser()
    const handler = vi.fn()
    renderBoard({
      [callback]: handler,
      completeLabel: "Mark done",
      deleteLabel: "Archive",
    })
    await user.click(
      screen.getAllByRole("button", { name: "Card actions" })[0]!
    )
    await user.click(screen.getByRole("menuitem", { name: label }))
    expect(handler).toHaveBeenCalledExactlyOnceWith("a")
  })

  it("restores keyboard focus after moving a card across columns and removing it", async () => {
    const externalRef = createRef<HTMLDivElement>()
    function EditableBoard() {
      const [items, setItems] = useState([cards[0]!])
      return (
        <KanbanBoard
          ref={externalRef}
          columns={columns}
          items={items}
          getColumnId={getColumnId}
          renderCard={renderCard}
          onMove={(item, stage) =>
            setItems((items) =>
              items.map((next) =>
                next.id === item.id ? { ...next, stage } : next
              )
            )
          }
          onDelete={(id) =>
            setItems((items) => items.filter((item) => item.id !== id))
          }
        />
      )
    }
    const user = createUser()
    render(<EditableBoard />)
    const trigger = screen.getByRole("button", { name: "Card actions" })
    expect(externalRef.current).toBe(screen.getByRole("group"))
    expect(trigger).toHaveAccessibleDescription("Write spec")
    trigger.focus()
    await user.keyboard("{Enter}")
    await user.keyboard("{Escape}")
    await vi.waitFor(() => expect(trigger).toHaveFocus())
    await user.keyboard("{Enter}")
    // Move down is disabled for the sole card; the first enabled action
    // moves it into Doing without any pointer gesture.
    await vi.waitFor(() =>
      expect(
        screen.getByRole("menuitem", { name: "Move to Doing" })
      ).toHaveFocus()
    )
    await user.keyboard("{Enter}")
    expect(
      within(
        document.querySelectorAll(
          '[data-slot="kanban-column"]'
        )[1]! as HTMLElement
      ).getByText("Write spec")
    ).toBeInTheDocument()
    const movedTrigger = screen.getByRole("button", { name: "Card actions" })
    await vi.waitFor(() => expect(movedTrigger).toHaveFocus())
    await user.keyboard("{Enter}")
    await user.click(screen.getByRole("menuitem", { name: "Remove" }))
    await vi.waitFor(() => expect(screen.getByRole("group")).toHaveFocus())
  })

  it("renders columns in order with counts, badges, and empty copy", () => {
    renderBoard({ emptyLabel: "Drop a card" })

    const rendered = document.querySelectorAll('[data-slot="kanban-column"]')
    expect(rendered).toHaveLength(3)
    const [todo, doing, done] = [...rendered] as HTMLElement[]
    expect(todo).toHaveClass("flex-1", "basis-40", "min-w-40")
    expect(todo).not.toHaveClass("w-72")
    expect(todo).not.toHaveClass("min-w-72")
    expect(todo).not.toHaveClass("basis-72")
    expect(todo).not.toHaveClass("shrink-0")
    expect(within(todo!).getByText("To do")).toBeInTheDocument()
    expect(within(todo!).getByText("2")).toBeInTheDocument()
    expect(within(todo!).getByText("Write spec")).toBeInTheDocument()
    expect(within(doing!).getByText("$1,200")).toBeInTheDocument()
    expect(within(done!).getByText("Nothing finished")).toBeVisible()
    expect(within(todo!).getByText("Drop a card")).toHaveClass("hidden")
  })

  it("puts the keyboard focus ring on the focused stop, not the whole card", () => {
    renderBoard({ onCardClick: vi.fn() })

    const card = slot("kanban-card")
    const body = slot("kanban-card-body")

    // Failed while both stops used `focusRingWithin` on the card: a keyboard
    // user could not tell the stops apart. Each stop now carries the shared
    // `focusRing` hook.
    expect(classes(card)).not.toContain("has-focus-visible:ring-2")
    expect(classes(card)).not.toContain("has-focus-visible:ring-ring")
    expect(classes(body)).toContain("focus-visible:ring-2")
    expect(classes(body)).toContain("focus-visible:ring-ring")
  })

  it("opens a card from its body and has no separate drag grip", async () => {
    const user = createUser()
    const onCardClick = vi.fn()
    renderBoard({ onCardClick })

    await user.click(screen.getByRole("button", { name: "Ship it" }))
    expect(onCardClick).toHaveBeenCalledTimes(1)
    expect(onCardClick).toHaveBeenCalledWith(cards[2])
    expect(
      screen.queryByRole("button", { name: "Drag to move" })
    ).not.toBeInTheDocument()
  })

  it("opens the card on a mouse press that does not move", () => {
    // jsdom cannot finish a real drag (see kanban-drag.test.tsx); these
    // pointer cases only prove a press under the distance never marks the
    // card dragging, so the click still reaches onCardClick.
    const onCardClick = vi.fn()
    renderBoard({ onCardClick })
    const body = screen.getByRole("button", { name: "Ship it" })
    const card = body.closest("[data-slot=kanban-card]")
    fireEvent.pointerDown(body, pointer({ clientX: 40, clientY: 40 }))
    expect(card).not.toHaveAttribute("data-dragging")
    fireEvent.pointerUp(body, pointer({ clientX: 40, clientY: 40 }))
    fireEvent.click(body)
    expect(onCardClick).toHaveBeenCalledTimes(1)
    expect(onCardClick).toHaveBeenCalledWith(cards[2])
  })

  it("opens the card when the mouse jitters under the drag distance", () => {
    const onCardClick = vi.fn()
    renderBoard({ onCardClick })
    const body = screen.getByRole("button", { name: "Ship it" })
    const card = body.closest("[data-slot=kanban-card]")
    fireEvent.pointerDown(body, pointer({ clientX: 40, clientY: 40 }))
    fireEvent.pointerMove(body, pointer({ clientX: 43, clientY: 41 }))
    expect(card).not.toHaveAttribute("data-dragging")
    fireEvent.pointerUp(body, pointer({ clientX: 43, clientY: 41 }))
    fireEvent.click(body)
    expect(onCardClick).toHaveBeenCalledTimes(1)
  })

  it("renders a static card body when cards do not open", () => {
    renderBoard()
    expect(
      screen.queryByRole("button", { name: "Write spec" })
    ).not.toBeInTheDocument()
    expect(screen.getByText("Write spec")).toBeInTheDocument()
  })

  it("shows card-sized skeleton placeholders while the first load has no items", () => {
    renderBoard({ items: [], isLoading: true })
    const placeholders = document.querySelectorAll(
      '[data-slot="kanban-card-skeleton"]'
    )
    expect(placeholders).toHaveLength(6)
    const first = placeholders[0]!
    expect(first).toHaveClass("flex", "border", "border-border", "bg-card")
    expect(first.querySelector(".p-3")).toBeTruthy()
    expect(first.querySelector(".size-9")).toHaveClass("m-1", "bg-skeleton")
    const bars = first.querySelectorAll("[data-slot=skeleton]")
    expect(bars.length).toBeGreaterThan(0)
    expect(bars[0]).toHaveClass("animate-pulse", "bg-skeleton")
    expect(bars[0]).not.toHaveClass("bg-muted")
    expect(bars[0]).not.toHaveClass("bg-input")
    expect(screen.queryByText("Drop here")).not.toBeInTheDocument()
  })

  it("dims the board while a refetch has items", () => {
    renderBoard({ isLoading: true })
    expect(
      document.querySelector('[data-slot="kanban-scroller"]')
    ).toHaveAttribute("data-loading")
  })

  it("keeps the drop rail hidden until a drag starts", () => {
    renderBoard({
      onComplete: vi.fn(),
      onDelete: vi.fn(),
      completeLabel: "Mark done",
    })
    const rail = document.querySelector('[data-slot="kanban-action-rail"]')
    expect(rail).toHaveAttribute("aria-hidden", "true")
    expect(rail).toHaveTextContent("Mark done")
    expect(rail).toHaveTextContent("Remove")
  })

  it("leaves out the drop rail without complete or delete handlers", () => {
    renderBoard()
    expect(
      document.querySelector('[data-slot="kanban-action-rail"]')
    ).not.toBeInTheDocument()
  })

  it("lets the consumer size the board, scroller, columns, and cards", () => {
    renderBoard({
      className: "max-w-3xl",
      scrollerClassName: "gap-2",
      columnClassName: "w-40 min-w-40",
      cardClassName: "shadow-none",
      "aria-label": "Pipeline",
    })
    const root = document.querySelector('[data-slot="kanban-board"]')
    expect(root).toHaveClass("max-w-3xl", "min-w-0")
    expect(root).not.toHaveClass("w-full")
    expect(root).toHaveAttribute("aria-label", "Pipeline")
    const scroller = document.querySelector('[data-slot="kanban-scroller"]')
    expect(scroller).toHaveClass("gap-2")
    expect(scroller).not.toHaveClass("gap-4")
    const column = document.querySelector('[data-slot="kanban-column"]')
    expect(column).toHaveClass("w-40", "min-w-40")
    expect(column).not.toHaveClass("min-w-72")
    const card = document.querySelector('[data-slot="kanban-card"]')
    expect(card).toHaveClass("shadow-none")
    expect(card).not.toHaveClass("shadow-sm")
    expect(
      document.querySelector('[data-slot="kanban-column-header"]')
    ).toBeInTheDocument()
  })
})

describe("KanbanSkeleton", () => {
  it("draws column chrome and card placeholders, not empty gray columns", () => {
    render(<KanbanSkeleton columnCount={3} className="gap-2" />)
    const root = document.querySelector('[data-slot="kanban-skeleton"]')
    expect(root).toHaveClass("gap-2")
    const columns = root!.querySelectorAll('[data-slot="kanban-column"]')
    expect(columns).toHaveLength(3)
    expect(columns[0]).toHaveClass(
      "flex-1",
      "basis-40",
      "min-w-40",
      "bg-muted/40"
    )
    expect(columns[0]).not.toHaveClass("animate-pulse", "bg-skeleton")
    expect(
      root!.querySelectorAll('[data-slot="kanban-card-skeleton"]')
    ).toHaveLength(6)
    const card = root!.querySelector('[data-slot="kanban-card-skeleton"]')
    expect(card).toHaveClass("border", "bg-card")
    const bars = root!.querySelectorAll("[data-slot=skeleton]")
    expect(bars.length).toBeGreaterThan(3)
    expect(bars[0]).toHaveClass("animate-pulse", "bg-skeleton")
    expect(bars[0]).not.toHaveClass("bg-muted")
    expect(bars[0]).not.toHaveClass("bg-input")
  })

  it("defaults to four columns and forwards columnClassName", () => {
    render(<KanbanSkeleton columnClassName="w-40" />)
    const columns = document.querySelectorAll(
      '[data-slot="kanban-skeleton"] [data-slot="kanban-column"]'
    )
    expect(columns).toHaveLength(4)
    expect(columns[0]).toHaveClass("w-40")
    expect(
      document.querySelectorAll(
        '[data-slot="kanban-skeleton"] [data-slot="kanban-card-skeleton"]'
      )
    ).toHaveLength(8)
  })
})

describe("buildKanbanGroups", () => {
  it("orders ids by column and skips unknown columns with a warning", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const groups = buildKanbanGroups(
      columns,
      [...cards, { id: "x", position: 1, title: "Lost", stage: "gone" }],
      getColumnId
    )
    expect(groups).toEqual({ todo: ["a", "b"], doing: ["c"], done: [] })
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"gone"'))
    warn.mockRestore()
  })
})

describe("resolveKanbanDrop", () => {
  const groups = { todo: ["a", "b"], doing: ["c"], done: [] }
  const base = {
    itemId: "a",
    initialGroup: "todo",
    index: 0,
  }

  it("routes drops on the rail to complete and delete", () => {
    expect(
      resolveKanbanDrop({ ...base, targetId: "__kanban_complete__" }, groups)
    ).toEqual({ kind: "complete", itemId: "a" })
    expect(
      resolveKanbanDrop({ ...base, targetId: "__kanban_delete__" }, groups)
    ).toEqual({ kind: "delete", itemId: "a" })
  })

  it("moves into an empty column by its id", () => {
    expect(
      resolveKanbanDrop({ ...base, targetId: "done", index: 0 }, groups)
    ).toEqual({
      kind: "move",
      itemId: "a",
      toColumnId: "done",
      beforeId: null,
      afterId: null,
    })
  })

  it("finds the column of a card target and its neighbours", () => {
    expect(
      resolveKanbanDrop({ ...base, targetId: "c", index: 1 }, groups)
    ).toEqual({
      kind: "move",
      itemId: "a",
      toColumnId: "doing",
      beforeId: "c",
      afterId: null,
    })
    expect(
      resolveKanbanDrop({ ...base, targetId: "c", index: 0 }, groups)
    ).toMatchObject({ toColumnId: "doing", beforeId: null, afterId: "c" })
  })

  it("reorders within a column and ignores a drop back in place", () => {
    expect(
      resolveKanbanDrop({ ...base, targetId: "b", index: 1 }, groups)
    ).toEqual({
      kind: "move",
      itemId: "a",
      toColumnId: "todo",
      beforeId: "b",
      afterId: null,
    })
    expect(
      resolveKanbanDrop({ ...base, targetId: "a", index: 0 }, groups)
    ).toBeNull()
  })

  it("clamps the index and defaults to the end of the column", () => {
    expect(
      resolveKanbanDrop({ ...base, targetId: "doing", index: 9 }, groups)
    ).toMatchObject({ toColumnId: "doing", beforeId: "c", afterId: null })
    expect(
      resolveKanbanDrop(
        { ...base, targetId: "doing", index: undefined },
        groups
      )
    ).toMatchObject({ toColumnId: "doing", beforeId: "c" })
  })

  it("asks an index function for a slot among the other cards", () => {
    const index = vi.fn(() => 1)
    expect(
      resolveKanbanDrop({ ...base, targetId: "todo", index }, groups)
    ).toMatchObject({ toColumnId: "todo", beforeId: "b", afterId: null })
    expect(index).toHaveBeenCalledExactlyOnceWith(["b"])
  })

  it("ignores drops it cannot place", () => {
    expect(resolveKanbanDrop({ ...base, targetId: null }, groups)).toBeNull()
    expect(
      resolveKanbanDrop({ ...base, targetId: "missing" }, groups)
    ).toBeNull()
    expect(
      resolveKanbanDrop(
        { ...base, initialGroup: null, targetId: "done" },
        groups
      )
    ).toBeNull()
  })
})

describe("kanban plugins", () => {
  const result = configureKanbanPlugins([...defaultPreset.plugins])

  it("keeps AutoScroller and every other default plugin but Accessibility", () => {
    expect(result).toContain(AutoScroller)
    const kept = defaultPreset.plugins.filter(
      (p) => p !== Feedback && p !== Accessibility
    )
    for (const plugin of kept) expect(result).toContain(plugin)
  })

  it("drops Accessibility, which would mark each card a button", () => {
    expect(result).not.toContain(Accessibility)
  })

  it("keeps Feedback with the drop animation off", () => {
    expect(result).not.toContain(Feedback)
    expect(
      result.find((p) => typeof p === "object" && p !== null)
    ).toMatchObject({ plugin: Feedback, options: { dropAnimation: null } })
  })

  it("drops OptimisticSortingPlugin from cards", () => {
    const cardPlugins = configureCardSortablePlugins([
      SortableKeyboardPlugin,
      OptimisticSortingPlugin,
    ])
    expect(cardPlugins).toContain(SortableKeyboardPlugin)
    expect(cardPlugins).not.toContain(OptimisticSortingPlugin)
  })

  it("skips the actions menu and uses distance for mouse and delay for touch", () => {
    expect(cardSensors[0]!.plugin).not.toBe(PointerSensor)
    expect(cardSensors[0]!.plugin.prototype).toBeInstanceOf(PointerSensor)
    const { options } = cardSensors[0]!
    const actions = document.createElement("button")
    actions.dataset.slot = "kanban-card-actions"
    expect(
      options.preventActivation!(
        { target: actions } as unknown as PointerEvent,
        {} as never
      )
    ).toBe(true)
    expect(
      options.preventActivation!(
        { target: document.createElement("button") } as unknown as PointerEvent,
        {} as never
      )
    ).toBe(false)
    const constraints = options.activationConstraints as (
      event: PointerEvent
    ) => unknown[]
    const mouse = constraints({ pointerType: "mouse" } as PointerEvent)
    const pen = constraints({ pointerType: "pen" } as PointerEvent)
    const touch = constraints({ pointerType: "touch" } as PointerEvent)
    expect(mouse).toHaveLength(1)
    expect(mouse[0]).toBeInstanceOf(PointerActivationConstraints.Distance)
    expect(constraintOptions(mouse[0]!).value).toBe(5)
    expect(pen).toHaveLength(1)
    expect(pen[0]).toBeInstanceOf(PointerActivationConstraints.Distance)
    expect(constraintOptions(pen[0]!).value).toBe(5)
    expect(touch).toHaveLength(1)
    expect(touch[0]).toBeInstanceOf(PointerActivationConstraints.Delay)
    expect(constraintOptions(touch[0]!)).toMatchObject({
      value: 250,
      tolerance: 5,
    })
  })
})

describe("KanbanBoard render counts", () => {
  // Interactions that repeat many times a second. Each case failed before
  // its fix; the PR that added it records the before and after.
  const stages = ["todo", "doing", "done"].map((id) => ({ id, label: id }))
  const manyCards: Card[] = stages.flatMap((column) =>
    Array.from({ length: 100 }, (_, index) => ({
      id: `${column.id}-${index}`,
      position: index,
      title: `${column.id} ${index}`,
      stage: column.id,
    }))
  )

  it("re-renders only the card whose item changed", () => {
    const renderCard = vi.fn((card: Card) => <span>{card.id}</span>)
    const props = {
      columns: stages,
      getColumnId,
      onMove: () => {},
      renderCard,
    }
    const { rerender } = render(<KanbanBoard {...props} items={manyCards} />)
    renderCard.mockClear()
    const next = manyCards.map((card) =>
      card.id === "doing-5" ? { ...card, position: 5.5 } : card
    )
    rerender(<KanbanBoard {...props} items={next} />)
    expect(renderCard).toHaveBeenCalledTimes(1)
    expect(renderCard).toHaveBeenCalledWith(next[105])
  })
})
