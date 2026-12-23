import * as React from "react"

import {
  KanbanBoard,
  KanbanSkeleton,
  type KanbanDropTarget,
} from "../src/kanban.js"

type Deal = { id: string; position: number; stage: string; name: string }

const columns = [
  { id: "new", label: "New", color: "var(--color-muted-foreground)" },
  { id: "talking", label: "Talking", color: "var(--color-primary)" },
  { id: "won", label: "Won", color: "var(--color-success)" },
]

const initialDeals: Deal[] = [
  { id: "1", position: 1, stage: "new", name: "Harbor Coffee" },
  { id: "2", position: 2, stage: "new", name: "North Clinic" },
  { id: "3", position: 1, stage: "talking", name: "Pine Studio" },
]

function getColumnId(deal: Deal) {
  return deal.stage
}

function renderCard(deal: Deal) {
  return <span className="text-sm font-medium">{deal.name}</span>
}

/** Midpoint between neighbours, the simplest fractional order. */
function positionBetween({ beforePosition, afterPosition }: KanbanDropTarget) {
  if (beforePosition == null && afterPosition == null) return 1
  if (beforePosition == null) return afterPosition! - 1
  if (afterPosition == null) return beforePosition + 1
  return (beforePosition + afterPosition) / 2
}

/**
 * A board that keeps its own items; a real app writes `onMove` to its store.
 * `withFinish` adds the Finish rail. The finish region stays aria-hidden
 * until a drag starts, so Playwright `getByRole` will not see it on press.
 */
export function KanbanStory({ withFinish = false }: { withFinish?: boolean }) {
  const [deals, setDeals] = React.useState(initialDeals)

  const moveDeal = React.useCallback(
    (deal: Deal, stage: string, target: KanbanDropTarget) => {
      const position = positionBetween(target)
      setDeals((current) =>
        current
          .map((d) => (d.id === deal.id ? { ...d, stage, position } : d))
          .sort((a, b) => a.position - b.position)
      )
    },
    []
  )

  const removeDeal = React.useCallback((id: string) => {
    setDeals((current) => current.filter((d) => d.id !== id))
  }, [])

  // Apps open a dialog here. Passing the handler makes the body a button,
  // so Tab reaches the card body and the card actions menu.
  const openDeal = React.useCallback(() => {
    return undefined
  }, [])

  return (
    <KanbanBoard
      aria-label="Deals"
      columns={columns}
      items={deals}
      getColumnId={getColumnId}
      onMove={moveDeal}
      onCardClick={openDeal}
      onComplete={withFinish ? removeDeal : undefined}
      onDelete={removeDeal}
      renderCard={renderCard}
      emptyLabel="No deals here"
    />
  )
}

/** The route-level placeholder. `min-h-48` keeps the demo short so the
 * card-sized bars read; apps omit it and get the board's drop-area height. */
export function KanbanSkeletonStory() {
  return <KanbanSkeleton columnCount={3} columnClassName="min-h-48" />
}

const fiveColumns = [
  { id: "new", label: "New", color: "var(--color-muted-foreground)" },
  { id: "talking", label: "Talking", color: "var(--color-primary)" },
  { id: "proposal", label: "Proposal", color: "var(--color-warning)" },
  { id: "won", label: "Won", color: "var(--color-success)" },
  { id: "lost", label: "Lost", color: "var(--color-destructive)" },
]

const fiveColumnDeals: Deal[] = [
  { id: "1", position: 1, stage: "new", name: "Harbor Coffee" },
  { id: "2", position: 1, stage: "talking", name: "North Clinic" },
  { id: "3", position: 1, stage: "proposal", name: "Pine Studio" },
]

/** Five pipeline columns in the kit's 900px canvas. */
export function KanbanFiveColumnStory() {
  return (
    <KanbanBoard
      aria-label="Pipeline"
      columns={fiveColumns}
      items={fiveColumnDeals}
      getColumnId={getColumnId}
      onMove={() => undefined}
      renderCard={renderCard}
      emptyLabel="No deals here"
    />
  )
}
