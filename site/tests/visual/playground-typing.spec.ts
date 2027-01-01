import { expect, test, type Locator } from "@playwright/test"

import { DESKTOP, openStory } from "../browser.mjs"

const PHRASE = "hello world"

/**
 * Type the phrase as separate keystrokes. `fill` is one DOM write, so it
 * cannot catch args round-trips that drop characters between keys.
 */
async function typePhrase(field: Locator) {
  await field.click()
  await field.press("Control+A")
  await field.pressSequentially(PHRASE, { delay: 0 })
}

test("Input playground keeps hello world with Controls open", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP)
  await page.goto("/?path=/story/forms-input--playground")
  await expect(
    page.getByRole("button", { name: "Hide addon panel" }).first()
  ).toBeVisible()
  const field = page
    .frameLocator("#storybook-preview-iframe")
    .getByRole("textbox", { name: "Title" })
  await typePhrase(field)
  await expect(field).toHaveValue(PHRASE)
  await field.blur()
  await expect(page.locator("#control-value")).toHaveValue(PHRASE)
})

test("Textarea playground keeps hello world with Controls open", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP)
  await page.goto("/?path=/story/forms-textarea--playground")
  await expect(
    page.getByRole("button", { name: "Hide addon panel" }).first()
  ).toBeVisible()
  const field = page
    .frameLocator("#storybook-preview-iframe")
    .getByRole("textbox", { name: "Notes" })
  await typePhrase(field)
  await expect(field).toHaveValue(PHRASE)
  await field.blur()
  await expect(page.locator("#control-value")).toHaveValue(PHRASE)
})

test("Input playground iframe keeps hello world", async ({ page }) => {
  await openStory(page, "", "forms-input--playground")
  const field = page.getByRole("textbox", { name: "Title" })
  await typePhrase(field)
  await expect(field).toHaveValue(PHRASE)
})

test("Textarea playground iframe keeps hello world", async ({ page }) => {
  await openStory(page, "", "forms-textarea--playground")
  const field = page.getByRole("textbox", { name: "Notes" })
  await typePhrase(field)
  await expect(field).toHaveValue(PHRASE)
})
