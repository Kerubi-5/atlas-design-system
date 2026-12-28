import * as React from "react"
import type { DragDropManager, DragMoveEvent } from "@dnd-kit/react"
import { isSortable } from "@dnd-kit/react/sortable"

import {
  resolveKanbanDrop,
  type KanbanDropInput,
  type KanbanGroups,
  type KanbanMove,
} from "./kanban-layout.js"
import { droppableIdFromPoint } from "./kanban-plugins.js"

type DragSource = DragDropManager["dragOperation"]["source"]

/**
 * The drop of `source` on `targetId` with the pointer at height `y`: below
 * every other card whose midpoint is above the pointer. The cards are measured
 * live, since a column can scroll during the drag, and dnd-kit's own index
 * never changes (see `configureCardSortablePlugins`). `null` when there is no
 * target or the source is not a card.
 */
export function dragInput(
  manager: DragDropManager,
  source: DragSource,
  targetId: string | number | undefined,
  y: number
): KanbanDropInput | null {
  if (!source || !isSortable(source) || targetId == null) return null
  const { id, initialGroup } = source
  return {
    itemId: String(id),
    targetId: String(targetId),
    initialGroup: initialGroup != null ? String(initialGroup) : null,
    index: (ids) =>
      ids.filter((cardId) => {
        const card = manager.registry.droppables.get(cardId)?.element
        if (!card) return false
        const { top, height } = card.getBoundingClientRect()
        return top + height / 2 < y
      }).length,
  }
}

/**
 * The move a release would make now, for the drop indicator. It follows the
 * pointer, dnd-kit's target, and scrolling. dnd-kit's collision event covers
 * all three but skips updates while a new target renders, so a pointer that
 * stops right then would leave the indicator in the wrong slot.
 */
export function useKanbanPreview(groups: KanbanGroups) {
  const [preview, setPreview] = React.useState<KanbanMove | null>(null)
  const drag = React.useRef<{
    manager: DragDropManager
    x: number
    y: number
  }>(null)

  const updatePreview = React.useCallback(() => {
    if (!drag.current) return
    const { manager, x, y } = drag.current
    const { source, target } = manager.dragOperation
    // The same target a release picks: under the pointer, else dnd-kit's.
    const targetId = droppableIdFromPoint(manager, x, y) ?? target?.id
    const input = dragInput(manager, source, targetId, y)
    const drop = input && resolveKanbanDrop(input, groups)
    const next = drop?.kind === "move" ? drop : null
    setPreview((current) =>
      current?.toColumnId === next?.toColumnId &&
      current?.beforeId === next?.beforeId &&
      current?.afterId === next?.afterId
        ? current
        : next
    )
  }, [groups])

  // Cards can also move under a still pointer: a column or the page scrolls,
  // or the app's data changes mid-drag.
  React.useEffect(() => {
    updatePreview()
    window.addEventListener("scroll", updatePreview, true)
    return () => window.removeEventListener("scroll", updatePreview, true)
  }, [updatePreview])

  const trackPointer = React.useCallback(
    (event: DragMoveEvent, manager: DragDropManager) => {
      const { clientX: x, clientY: y } = event.nativeEvent as PointerEvent
      drag.current = { manager, x, y }
      updatePreview()
    },
    [updatePreview]
  )

  const endPreview = React.useCallback(() => {
    drag.current = null
    setPreview(null)
  }, [])

  return { preview, trackPointer, updatePreview, endPreview }
}
