"use client"

import * as React from "react"
import {
  DragDropProvider,
  DragOverlay,
  useDragOperation,
  useDroppable,
  type DragDropManager,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/react"
import { useSortable } from "@dnd-kit/react/sortable"
import {
  CheckCircle2,
  MoreHorizontal,
  Trash2,
  type LucideIcon,
} from "lucide-react"

import { Button } from "./button.js"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu.js"
import { dragInput, useKanbanPreview } from "./internal/kanban-drag.js"
import {
  KANBAN_COMPLETE_ID,
  KANBAN_DELETE_ID,
  buildKanbanGroups,
  resolveKanbanDrop,
  type KanbanDropInput,
  type KanbanGroups,
} from "./internal/kanban-layout.js"
import {
  cardSensors,
  configureCardSortablePlugins,
  configureKanbanPlugins,
} from "./internal/kanban-plugins.js"
import { focusRing } from "./internal/styles.js"
import { revealInline } from "./internal/use-horizontal-overflow.js"
import { Skeleton } from "./skeleton.js"
import { cn } from "./utils.js"

/**
 * One board column. Columns render in the order given. `color` (any CSS
 * color) draws a status dot; `badge` is trailing header meta such as a total.
 */
export type KanbanColumn = {
  /** Matches what `getColumnId` returns for the column's cards. */
  id: string
  /** Header text. */
  label: string
  /** Any CSS color; draws a status dot before the label. No dot when omitted. */
  color?: string
  /** Trailing header meta under the card count, such as a total. */
  badge?: React.ReactNode
  /** Replaces the board's `emptyLabel` for this column. */
  emptyLabel?: string
}

/**
 * Positions of the cards on either side of the drop slot (`undefined` at a
 * column edge). Feed them to a fractional-index helper to store the order.
 */
export type KanbanDropTarget = {
  /** `position` of the card above the drop slot; `undefined` at the top. */
  beforePosition: number | undefined
  /** `position` of the card below the drop slot; `undefined` at the bottom. */
  afterPosition: number | undefined
}

export type KanbanBoardProps<T extends { id: string; position: number }> = {
  /** The board's columns, in display order. */
  columns: KanbanColumn[]
  /** Every card, in display order; sort by `position` first. A card whose column id is unknown is not shown. */
  items: T[]
  /** The id of the column a card belongs in. */
  getColumnId: (item: T) => string
  /**
   * Every column change or reorder, from dragging or the actions menu. A
   * dragged card lands above or below the card under the pointer, whichever
   * half it is on, and at the end on the empty space below the cards.
   */
  onMove: (item: T, toColumnId: string, target: KanbanDropTarget) => void
  /** Offers Finish in each card's actions menu and a drop zone while dragging. */
  onComplete?: (itemId: string) => void
  /** Offers Remove in each card's actions menu and a drop zone while dragging. */
  onDelete?: (itemId: string) => void
  /**
   * Card body; the board adds the chrome and sorting. Cards re-render
   * only when their item changes while this and `onCardClick` keep their
   * identity, so define them outside the render or wrap them in `useCallback`.
   */
  renderCard: (item: T) => React.ReactNode
  /** Makes the card body a button. */
  onCardClick?: (item: T) => void
  /** Skeleton cards on a first load with no items; dims the board on a refetch. */
  isLoading?: boolean
  /** Text in a column with no cards. Default `"Drop here"`. */
  emptyLabel?: string
  /** Text for the Finish action and drop zone. Default `"Finish"`. */
  completeLabel?: string
  /** Text for the Remove action and drop zone. Default `"Remove"`. */
  deleteLabel?: string
  /** Classes for the horizontal scroller that holds the columns. */
  scrollerClassName?: string
  /** Classes for every column, e.g. to pin a width instead of growing. */
  columnClassName?: string
  /** Classes for every card, including the one under the pointer while dragging. */
  cardClassName?: string
} & Omit<React.ComponentProps<"div">, "children">

/** Column droppables lose to cards, so a drop lands between cards. */
const COLUMN_DROP_PRIORITY = 1
/** Rail zones beat columns when both are under the pointer. */
const ACTION_ZONE_PRIORITY = 10

/** Grow to fill the board; 10rem floor so five columns still fit 900px. */
const columnSize = "flex-1 basis-40 min-w-40 min-h-[min(70vh,32rem)]"
const columnChrome =
  "flex snap-start flex-col gap-3 p-3 bg-muted/40 ring-1 ring-foreground/5"
const columnBody =
  "-mx-3 -my-1 flex min-h-32 flex-1 flex-col gap-2 overflow-y-auto py-1 pr-4 pl-3"
const columnHeader =
  "flex flex-wrap items-start justify-between gap-x-2 gap-y-0.5"
const cardChrome = "flex border border-border bg-card text-card-foreground"

/**
 * Where the dragged card will land. It runs the full width of the column so
 * it shows on both sides of the dragged copy, which covers the cards around
 * it. The vertical margins cancel the line's height and flex gap, so showing
 * it moves no card; the first one sits a pixel lower, clear of the clip edge.
 */
function DropIndicator() {
  return (
    <div
      aria-hidden
      data-slot="kanban-drop-indicator"
      className="-my-1.25 -mr-4 -ml-3 border-t-2 border-ring first:translate-y-px"
    />
  )
}

function KanbanCardPlaceholder() {
  return (
    <div
      data-slot="kanban-card-skeleton"
      className={cn(cardChrome, "shadow-sm")}
    >
      {/* Same chrome as a real card, with --skeleton bars. */}
      <div className="min-w-0 flex-1 p-3">
        <Skeleton className="h-5 w-3/4" />
      </div>
      <Skeleton className="m-1 size-9 shrink-0" />
    </div>
  )
}

/** Only action menus consume board updates, leaving memoized card bodies alone. */
const KanbanActionsContext = React.createContext<{
  columns: KanbanColumn[]
  groups: KanbanGroups
  perform: (input: KanbanDropInput) => void
  completeLabel: string | null
  deleteLabel: string | null
  focusCard: (id: string) => void
} | null>(null)

/**
 * Drag-and-drop board built on dnd-kit. The consumer owns `items` and maps
 * each to a column; the board derives its layout from them, so an optimistic
 * cache update is the only state. Cards drag from anywhere except the actions
 * menu; a click still opens the card. The columns scroll sideways natively.
 * Each card's actions menu offers the same operations without dragging.
 */
function KanbanBoard<T extends { id: string; position: number }>({
  columns,
  items,
  getColumnId,
  onMove,
  onComplete,
  onDelete,
  renderCard,
  onCardClick,
  isLoading = false,
  emptyLabel = "Drop here",
  completeLabel: finishText = "Finish",
  deleteLabel: removeText = "Remove",
  className,
  scrollerClassName,
  columnClassName,
  cardClassName,
  ref,
  ...props
}: KanbanBoardProps<T>) {
  const boardRef = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => boardRef.current!, [])

  const itemById = React.useMemo(
    () => new Map(items.map((item) => [item.id, item])),
    [items]
  )
  const groups = React.useMemo(
    () => buildKanbanGroups(columns, items, getColumnId),
    [columns, items, getColumnId]
  )

  // `null` where the board does not offer the action.
  const completeLabel = onComplete ? finishText : null
  const deleteLabel = onDelete ? removeText : null

  const showSkeletons = isLoading && items.length === 0
  const dimmed = isLoading && !showSkeletons

  const perform = React.useCallback(
    (input: KanbanDropInput) => {
      const drop = resolveKanbanDrop(input, groups)
      if (!drop) return
      if (drop.kind === "complete") return onComplete?.(drop.itemId)
      if (drop.kind === "delete") return onDelete?.(drop.itemId)
      const item = itemById.get(drop.itemId)
      if (!item) return
      onMove(item, drop.toColumnId, {
        beforePosition: drop.beforeId
          ? itemById.get(drop.beforeId)?.position
          : undefined,
        afterPosition: drop.afterId
          ? itemById.get(drop.afterId)?.position
          : undefined,
      })
    },
    [groups, itemById, onComplete, onDelete, onMove]
  )

  const { preview, trackPointer, updatePreview, endPreview } =
    useKanbanPreview(groups)

  const handleDragOver = React.useCallback(
    (event: DragOverEvent) => {
      // Layout comes from `items`; stop dnd-kit moving cards between groups.
      event.preventDefault()
      updatePreview()
    },
    [updatePreview]
  )

  const handleDragEnd = React.useCallback(
    (event: DragEndEvent, manager: DragDropManager) => {
      endPreview()
      if (event.canceled) return
      const { source, target } = event.operation
      const { clientY } = event.nativeEvent as PointerEvent
      const input = dragInput(manager, source, target?.id, clientY)
      if (input) perform(input)
    },
    [endPreview, perform]
  )

  const focusCard = React.useCallback((id: string) => {
    const board = boardRef.current
    const triggers = board?.querySelectorAll<HTMLButtonElement>(
      '[data-slot="kanban-card-actions"]'
    )
    // A column change remounts the card; removal falls back to another card
    // or the board when empty, instead of leaving focus on the document.
    const trigger =
      triggers && [...triggers].find((node) => node.dataset.cardId === id)
    const target = trigger ?? triggers?.[0] ?? board
    target?.focus()
  }, [])

  const actions = React.useMemo(
    () => ({
      columns,
      groups,
      perform,
      completeLabel,
      deleteLabel,
      focusCard,
    }),
    [columns, groups, perform, completeLabel, deleteLabel, focusCard]
  )

  const renderOverlay = React.useCallback(
    (source: { id: string | number } | null) => {
      const item = source ? itemById.get(String(source.id)) : undefined
      if (!item) return null
      return (
        <div
          data-slot="kanban-drag-overlay"
          className={cn(
            cardChrome,
            "shadow-lg ring-2 ring-ring/30",
            cardClassName
          )}
        >
          <div className="min-w-0 flex-1 p-3">{renderCard(item)}</div>
        </div>
      )
    },
    [cardClassName, itemById, renderCard]
  )

  // `min-w-0` lets a flex or grid parent shrink the board so the scroller,
  // not the page, overflows.
  return (
    <div
      ref={boardRef}
      role="group"
      tabIndex={-1}
      data-slot="kanban-board"
      className={cn("min-w-0", focusRing, className)}
      {...props}
    >
      <KanbanActionsContext.Provider value={actions}>
        <DragDropProvider
          plugins={configureKanbanPlugins}
          onDragMove={trackPointer}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div
            data-slot="kanban-scroller"
            data-loading={dimmed || undefined}
            onFocus={(event) => {
              const card = (event.target as Element).closest(
                '[data-slot="kanban-card"]'
              )
              if (card) revealInline(event.currentTarget, card)
            }}
            className={cn(
              "flex min-w-0 gap-4 overflow-x-auto pb-2",
              // AutoScroller scrolls in small steps near the edge; mandatory
              // snap would pull each one back, so it is off mid-drag and
              // while a card stop is focused.
              "snap-x snap-mandatory scroll-px-2 has-data-dragging:snap-none focus-within:snap-none",
              "data-loading:opacity-60",
              scrollerClassName
            )}
          >
            {columns.map((column) => {
              const ids = groups[column.id] ?? []
              const slot = preview?.toColumnId === column.id ? preview : null
              return (
                <KanbanColumnView
                  key={column.id}
                  column={column}
                  count={showSkeletons ? 0 : ids.length}
                  emptyLabel={column.emptyLabel ?? emptyLabel}
                  loading={showSkeletons}
                  className={columnClassName}
                >
                  {ids.map((id, index) => {
                    const item = itemById.get(id)
                    if (!item) return null
                    return (
                      <React.Fragment key={id}>
                        {slot?.afterId === id ? <DropIndicator /> : null}
                        <KanbanCardView
                          item={item}
                          index={index}
                          column={column.id}
                          onCardClick={onCardClick}
                          className={cardClassName}
                          renderCard={renderCard}
                        />
                      </React.Fragment>
                    )
                  })}
                  {/* An empty column shows its own text and ring instead. */}
                  {slot?.beforeId && !slot.afterId ? <DropIndicator /> : null}
                </KanbanColumnView>
              )
            })}
          </div>
          {onComplete || onDelete ? (
            <ActionRail
              completeLabel={completeLabel}
              deleteLabel={deleteLabel}
            />
          ) : null}
          <DragOverlay dropAnimation={null}>{renderOverlay}</DragOverlay>
        </DragDropProvider>
      </KanbanActionsContext.Provider>
    </div>
  )
}

function KanbanColumnView({
  column,
  count,
  emptyLabel,
  loading,
  className,
  children,
}: {
  column: KanbanColumn
  count: number
  emptyLabel: string
  loading: boolean
  className?: string
  children: React.ReactNode
}) {
  const { ref, isDropTarget } = useDroppable({
    id: column.id,
    type: "column",
    accept: "item",
    collisionPriority: COLUMN_DROP_PRIORITY,
  })
  const empty = count === 0

  return (
    <div
      ref={ref}
      data-slot="kanban-column"
      data-drop-target={isDropTarget || undefined}
      className={cn(
        columnChrome,
        "data-drop-target:bg-muted/60 data-drop-target:ring-2 data-drop-target:ring-ring/60",
        columnSize,
        className
      )}
    >
      {/* The name truncates; the count and badge wrap under it, to the
          right, once they no longer fit beside it. */}
      <div data-slot="kanban-column-header" className={columnHeader}>
        <span className="flex max-w-full min-w-0 items-center gap-2 text-xs font-semibold tracking-widest uppercase">
          {column.color ? (
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: column.color }}
            />
          ) : null}
          <span className="truncate leading-tight" title={column.label}>
            {column.label}
          </span>
        </span>
        <span className="ml-auto flex max-w-full min-w-0 flex-col items-end gap-0.5 text-muted-foreground tabular-nums">
          <span className="text-xs">{count}</span>
          {column.badge ? (
            <span className="max-w-full truncate text-micro font-medium">
              {column.badge}
            </span>
          ) : null}
        </span>
      </div>
      {/* The scroll area clips at its padding edge, so it reaches the column's
          sides for the drop line and keeps 4px above and below the cards for
          the focused stop's ring (2px ring + 2px gap). The negative margins
          put the cards back where the column's padding has them; the right
          keeps a 4px gutter. */}
      <div className={columnBody}>
        {loading ? (
          <>
            <KanbanCardPlaceholder />
            <KanbanCardPlaceholder />
          </>
        ) : (
          <>
            {children}
            <p
              data-slot="kanban-column-empty"
              aria-hidden={!empty}
              className={cn(
                "border border-dashed px-3 py-6 text-center text-xs text-muted-foreground",
                !empty && "hidden"
              )}
            >
              {emptyLabel}
            </p>
          </>
        )}
      </div>
    </div>
  )
}

const stopFocus = cn(focusRing, "relative focus-visible:z-10")

function KanbanCardViewImpl<T extends { id: string }>({
  item,
  index,
  column,
  onCardClick,
  className,
  renderCard,
}: {
  item: T
  index: number
  column: string
  onCardClick?: (item: T) => void
  className?: string
  renderCard: (item: T) => React.ReactNode
}) {
  const bodyId = React.useId()
  const children = renderCard(item)
  const { ref, isDragging } = useSortable({
    id: item.id,
    index,
    type: "item",
    accept: "item",
    group: column,
    transition: null,
    sensors: cardSensors,
    plugins: configureCardSortablePlugins,
  })

  return (
    <div
      ref={ref}
      data-slot="kanban-card"
      data-dragging={isDragging || undefined}
      className={cn(
        cardChrome,
        "shadow-sm transition-[box-shadow,opacity,border-color]",
        // The overlay moves; the source keeps its slot.
        "data-dragging:pointer-events-none data-dragging:invisible",
        onCardClick && "hover:border-foreground/15",
        className
      )}
    >
      {/* The body and the actions menu are separate tab stops; each draws its own ring. */}
      {onCardClick ? (
        <button
          id={bodyId}
          type="button"
          data-slot="kanban-card-body"
          onClick={() => onCardClick(item)}
          className={cn(
            "min-w-0 flex-1 cursor-pointer p-3 text-left hover:bg-muted/20",
            stopFocus
          )}
        >
          {children}
        </button>
      ) : (
        <div
          id={bodyId}
          data-slot="kanban-card-body"
          className="min-w-0 flex-1 p-3"
        >
          {children}
        </div>
      )}
      <KanbanCardActions
        itemId={item.id}
        column={column}
        index={index}
        bodyId={bodyId}
      />
    </div>
  )
}

function KanbanCardActions({
  itemId,
  column,
  index,
  bodyId,
}: {
  itemId: string
  column: string
  index: number
  bodyId: string
}) {
  const actions = React.useContext(KanbanActionsContext)!
  const choose = (targetId: string, targetIndex?: number) =>
    actions.perform({
      itemId,
      initialGroup: column,
      targetId,
      index: targetIndex,
    })

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          data-slot="kanban-card-actions"
          data-card-id={itemId}
          aria-label="Card actions"
          aria-describedby={bodyId}
          className="m-1 self-start"
        >
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        aria-label="Card actions"
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          actions.focusCard(itemId)
        }}
      >
        <DropdownMenuItem
          disabled={index === 0}
          onSelect={() => choose(column, index - 1)}
        >
          Move up
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={index === (actions.groups[column]?.length ?? 0) - 1}
          onSelect={() => choose(column, index + 1)}
        >
          Move down
        </DropdownMenuItem>
        {actions.columns
          .filter((next) => next.id !== column)
          .map((next) => (
            <DropdownMenuItem key={next.id} onSelect={() => choose(next.id)}>
              Move to {next.label}
            </DropdownMenuItem>
          ))}
        {actions.completeLabel != null || actions.deleteLabel != null ? (
          <DropdownMenuSeparator />
        ) : null}
        {actions.completeLabel != null ? (
          <DropdownMenuItem onSelect={() => choose(KANBAN_COMPLETE_ID)}>
            {actions.completeLabel}
          </DropdownMenuItem>
        ) : null}
        {actions.deleteLabel != null ? (
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => choose(KANBAN_DELETE_ID)}
          >
            {actions.deleteLabel}
          </DropdownMenuItem>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/**
 * Memoized so a board update re-renders only the cards whose item, index or
 * column changed, when `renderCard` and the other props keep their identity.
 */
const KanbanCardView = React.memo(
  KanbanCardViewImpl
) as typeof KanbanCardViewImpl

/**
 * Finish / Remove zones under the board while a card drags. Not sticky: a
 * sticky rail overlapping tall columns stole their drops.
 */
function ActionRail({
  completeLabel,
  deleteLabel,
}: {
  completeLabel: string | null
  deleteLabel: string | null
}) {
  const dragging = useDragOperation().source != null
  return (
    <div
      data-slot="kanban-action-rail"
      aria-hidden={!dragging}
      className={cn(
        "relative z-20 -mx-1 mt-3 flex flex-col gap-2 bg-background px-1 pb-1 sm:flex-row",
        !dragging && "pointer-events-none"
      )}
    >
      {completeLabel != null ? (
        <ActionZone
          id={KANBAN_COMPLETE_ID}
          label={completeLabel}
          regionLabel="Drop here to finish"
          icon={CheckCircle2}
          tone="success"
          visible={dragging}
        />
      ) : null}
      {deleteLabel != null ? (
        <ActionZone
          id={KANBAN_DELETE_ID}
          label={deleteLabel}
          regionLabel="Drop here to remove"
          icon={Trash2}
          tone="destructive"
          visible={dragging}
        />
      ) : null}
    </div>
  )
}

const zoneTone = {
  success: {
    idle: "border-success/60 bg-success/10 text-success",
    active: "border-success bg-success/25 text-success ring-2 ring-success/40",
  },
  destructive: {
    idle: "border-destructive/60 bg-destructive/10 text-destructive",
    active:
      "border-destructive bg-destructive/25 text-destructive ring-2 ring-destructive/40",
  },
} as const

function ActionZone({
  id,
  label,
  regionLabel,
  icon: Icon,
  tone,
  visible,
}: {
  id: string
  label: string
  regionLabel: string
  icon: LucideIcon
  tone: keyof typeof zoneTone
  visible: boolean
}) {
  const { ref, isDropTarget } = useDroppable({
    id,
    type: "column",
    accept: "item",
    collisionPriority: ACTION_ZONE_PRIORITY,
    disabled: !visible,
  })

  // A ring, not a scale, marks the target: scale clips in overflow parents.
  return (
    <div
      ref={ref}
      role="region"
      aria-label={regionLabel}
      aria-hidden={!visible}
      data-slot="kanban-action-zone"
      data-drop-target={isDropTarget || undefined}
      className={cn(
        "relative z-10 flex flex-1 items-center justify-center gap-2 border-2 border-dashed p-3",
        "text-sm font-medium transition-[box-shadow,border-color,background-color,color] duration-150",
        visible ? "opacity-100" : "pointer-events-none opacity-0",
        isDropTarget ? zoneTone[tone].active : zoneTone[tone].idle
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      {label}
    </div>
  )
}

/** Board-shaped placeholder for a route `loading` file. */
function KanbanSkeleton({
  columnCount = 4,
  className,
  columnClassName,
  ...props
}: {
  /** How many placeholder columns to draw. Default 4. */
  columnCount?: number
  /** Classes for every placeholder column, e.g. to match the board's width. */
  columnClassName?: string
} & Omit<React.ComponentProps<"div">, "children">) {
  return (
    <div
      data-slot="kanban-skeleton"
      className={cn("flex gap-4 overflow-hidden", className)}
      {...props}
    >
      {Array.from({ length: columnCount }, (_, index) => (
        <div
          key={index}
          data-slot="kanban-column"
          className={cn(columnChrome, columnSize, columnClassName)}
        >
          {/* Loaded column chrome; card-sized --skeleton bars, not gray blocks. */}
          <div data-slot="kanban-column-header" className={columnHeader}>
            <Skeleton className="h-3 w-24" />
            <Skeleton className="ml-auto h-3 w-4" />
          </div>
          <div className={columnBody}>
            <KanbanCardPlaceholder />
            <KanbanCardPlaceholder />
          </div>
        </div>
      ))}
    </div>
  )
}

export { KanbanBoard, KanbanSkeleton }
