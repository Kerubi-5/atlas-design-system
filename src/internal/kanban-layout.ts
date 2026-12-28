import { clamp } from "./math.js"

/** Column id → ordered card ids, derived from the consumer's `items`. */
export type KanbanGroups = Record<string, string[]>

/** Drop zone ids for the drag-time action rail. */
export const KANBAN_COMPLETE_ID = "__kanban_complete__"
export const KANBAN_DELETE_ID = "__kanban_delete__"

export function buildKanbanGroups<T extends { id: string }>(
  columns: { id: string }[],
  items: T[],
  getColumnId: (item: T) => string
): KanbanGroups {
  const groups: KanbanGroups = {}
  for (const column of columns) groups[column.id] = []
  for (const item of items) {
    const columnId = getColumnId(item)
    const group = groups[columnId]
    if (!group) {
      console.warn(
        `[KanbanBoard] item "${item.id}" maps to unknown column "${columnId}" and is not rendered`
      )
      continue
    }
    group.push(item.id)
  }
  return groups
}

/** A drop or an actions menu command, reduced to plain ids. */
export type KanbanDropInput = {
  itemId: string
  /** What the card lands on: a column, a card, or a rail zone. */
  targetId: string | null
  /** Column the card started in. */
  initialGroup: string | null
  /**
   * Slot among the target column's other cards (their ids, in order), or a
   * function that finds it. The end of the column when omitted.
   */
  index?: number | ((ids: string[]) => number)
}

export type KanbanDrop =
  | { kind: "complete"; itemId: string }
  | { kind: "delete"; itemId: string }
  | KanbanMove

export type KanbanMove = {
  kind: "move"
  itemId: string
  toColumnId: string
  /** Card above the slot; `null` at the top. */
  beforeId: string | null
  /** Card below the slot; `null` at the bottom. */
  afterId: string | null
}

/** The column that `targetId` names, or that holds the card it names. */
function targetColumn(targetId: string | null, groups: KanbanGroups) {
  if (targetId == null || targetId in groups) return targetId
  return Object.keys(groups).find((id) => groups[id]!.includes(targetId))
}

/**
 * Turn a drop into a complete, delete, or move with the neighbours at the
 * insertion slot. `null` when the drop changes nothing.
 */
export function resolveKanbanDrop(
  input: KanbanDropInput,
  groups: KanbanGroups
): KanbanDrop | null {
  const { itemId, targetId, initialGroup, index: slot } = input
  if (targetId === KANBAN_COMPLETE_ID) return { kind: "complete", itemId }
  if (targetId === KANBAN_DELETE_ID) return { kind: "delete", itemId }

  const toColumnId = targetColumn(targetId, groups)
  if (!initialGroup || !toColumnId) return null

  const columnItems = groups[toColumnId] ?? []
  const remaining = columnItems.filter((id) => id !== itemId)
  const rawIndex = typeof slot === "function" ? slot(remaining) : slot
  const index = clamp(rawIndex ?? remaining.length, 0, remaining.length)
  if (initialGroup === toColumnId && index === columnItems.indexOf(itemId)) {
    return null
  }

  return {
    kind: "move",
    itemId,
    toColumnId,
    beforeId: index > 0 ? (remaining[index - 1] ?? null) : null,
    afterId: remaining[index] ?? null,
  }
}
