import { expect, test, type Page } from "@playwright/test"

import { DESKTOP, THEMES, openStory } from "../browser.mjs"

/** The board starts as New: Harbor Coffee, North Clinic. Talking: Pine Studio. */
const START = [["Harbor Coffee", "North Clinic"], ["Pine Studio"], []]

const INDICATOR = '[data-slot="kanban-drop-indicator"]'

function card(page: Page, name: string) {
  return page.locator('[data-slot="kanban-card"]').filter({ hasText: name })
}

/** Each column's card names, top to bottom. */
function board(page: Page) {
  return page
    .locator('[data-slot="kanban-column"]')
    .evaluateAll((columns) =>
      columns.map((column) =>
        Array.from(
          column.querySelectorAll('[data-slot="kanban-card-body"]'),
          (body) => body.textContent
        )
      )
    )
}

async function boxOf(page: Page, name: string) {
  const box = await card(page, name).boundingBox()
  if (!box) throw new Error(`${name} has no layout box`)
  return box
}

/** Press a card and move to a point `at` (0 top, 1 bottom) down another. */
async function dragOver(page: Page, name: string, target: string, at: number) {
  const from = await boxOf(page, name)
  const to = await boxOf(page, target)
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(to.x + to.width / 2, to.y + to.height * at, {
    steps: 12,
  })
}

/** Let go, and wait for the drag to end; the board has any move by then. */
async function release(page: Page) {
  await page.mouse.up()
  await expect(
    page.locator('[data-slot="kanban-card"][data-dragging]')
  ).toHaveCount(0)
}

test.describe("Kanban drop position", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: DESKTOP.width, height: DESKTOP.height })
    await openStory(page, "", "data-display-kanban--board")
    expect(await board(page)).toEqual(START)
  })

  for (const [what, name, target, at, expected] of [
    [
      "down its column",
      "Harbor Coffee",
      "North Clinic",
      0.85,
      [["North Clinic", "Harbor Coffee"], ["Pine Studio"], []],
    ],
    [
      "up its column",
      "North Clinic",
      "Harbor Coffee",
      0.15,
      [["North Clinic", "Harbor Coffee"], ["Pine Studio"], []],
    ],
    [
      "above a card in another column",
      "Harbor Coffee",
      "Pine Studio",
      0.15,
      [["North Clinic"], ["Harbor Coffee", "Pine Studio"], []],
    ],
    [
      "below a card in another column",
      "Harbor Coffee",
      "Pine Studio",
      0.85,
      [["North Clinic"], ["Pine Studio", "Harbor Coffee"], []],
    ],
  ] as const) {
    test(`a card drops ${what}, where the line shows`, async ({ page }) => {
      await dragOver(page, name, target, at)
      const line = page.locator(INDICATOR)
      await expect(line).toHaveCount(1)
      const lineBox = (await line.boundingBox())!
      const targetBox = await boxOf(page, target)
      expect(lineBox.y < targetBox.y).toBe(at < 0.5)

      await release(page)
      await expect(line).toHaveCount(0)
      expect(await board(page)).toEqual(expected)
    })
  }

  test("a drop on empty column space goes to the end", async ({ page }) => {
    // The column is much taller than its one card; the middle is empty.
    await card(page, "Harbor Coffee").dragTo(
      page.locator('[data-slot="kanban-column"]').nth(1)
    )
    await expect
      .poll(() => board(page))
      .toEqual([["North Clinic"], ["Pine Studio", "Harbor Coffee"], []])
  })

  test("a card let go near where it was picked up stays there", async ({
    page,
  }) => {
    await dragOver(page, "Harbor Coffee", "Harbor Coffee", 0.9)
    await expect(card(page, "Harbor Coffee")).toHaveAttribute("data-dragging")
    await expect(page.locator(INDICATOR)).toHaveCount(0)
    await release(page)
    expect(await board(page)).toEqual(START)
  })

  test("Escape removes the line and moves nothing", async ({ page }) => {
    await dragOver(page, "Harbor Coffee", "North Clinic", 0.85)
    await expect(page.locator(INDICATOR)).toHaveCount(1)
    await page.keyboard.press("Escape")
    await expect(page.locator(INDICATOR)).toHaveCount(0)
    await release(page)
    expect(await board(page)).toEqual(START)
  })

  test("the line shows beside the dragged card and moves no card", async ({
    page,
  }) => {
    const before = await boxOf(page, "Pine Studio")
    await dragOver(page, "Harbor Coffee", "Pine Studio", 0.15)
    const line = page.locator(INDICATOR)
    await expect(line).toHaveCount(1)
    expect(await boxOf(page, "Pine Studio")).toEqual(before)

    // The dragged copy covers the cards, so the line has to stick out of it.
    const lineBox = (await line.boundingBox())!
    const copy = (await page
      .locator('[data-slot="kanban-drag-overlay"]')
      .boundingBox())!
    expect(lineBox.x).toBeLessThan(copy.x - 4)
    expect(lineBox.x + lineBox.width).toBeGreaterThan(copy.x + copy.width + 4)
    await page.mouse.up()
  })
})

for (const theme of THEMES) {
  test(`the drop line while dragging (${theme})`, async ({ page }) => {
    await openStory(page, "", "data-display-kanban--board", theme)
    await dragOver(page, "Harbor Coffee", "North Clinic", 0.85)
    await expect(page.locator(INDICATOR)).toHaveCount(1)
    await expect(page).toHaveScreenshot(`kanban-drop-line-${theme}.png`)
    await page.mouse.up()
  })
}
