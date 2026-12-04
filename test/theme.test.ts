import { describe, expect, it } from "vitest"

import { readRepoFile, srcModules } from "./repo-files.js"

/** Rules in the shipped `theme.css`. */
describe("theme.css", () => {
  // Found in the 1.0 audit; failed before its fix.
  it("stops motion for people who ask for reduced motion", () => {
    const css = readRepoFile("theme.css")
    const block = css.slice(css.indexOf("@media (prefers-reduced-motion"))
    expect(block).toMatch(/animation-duration: 0\.01ms !important/)
    expect(block).toMatch(/transition-duration: 0\.01ms !important/)
  })

  it("themes the dialog scrim as --overlay in light and dark", () => {
    const css = readRepoFile("theme.css")
    expect(css).toMatch(/--color-overlay:\s*var\(--overlay\)/)
    const root = css.slice(css.indexOf(":root {"), css.indexOf("\n.dark {"))
    const dark = css.slice(css.indexOf("\n.dark {"), css.indexOf("\n@layer"))
    expect(root).toMatch(/--overlay:\s*oklch\(0 0 0 \/ 20%\)/)
    expect(dark).toMatch(/--overlay:\s*oklch\(0 0 0 \/ 50%\)/)
  })

  it("registers text-micro in @theme at 0.625rem", () => {
    // A file-wide match would still pass if the token only survived in a
    // comment. Tailwind emits `text-micro` from the @theme block.
    const css = readRepoFile("theme.css")
    const theme = css.slice(
      css.indexOf("@theme inline"),
      css.indexOf(":root {")
    )
    expect(theme).toMatch(/--text-micro:\s*0\.625rem/)
  })

  it("defines the selected wash and foreground in light and dark", () => {
    const css = readRepoFile("theme.css")
    const root = css.slice(css.indexOf(":root {"), css.indexOf("\n.dark {"))
    const dark = css.slice(css.indexOf("\n.dark {"), css.indexOf("\n@layer"))
    expect(css).toMatch(/--color-selected:\s*var\(--selected\)/)
    expect(css).toMatch(
      /--color-selected-foreground:\s*var\(--selected-foreground\)/
    )
    expect(root).toMatch(
      /--selected:\s*color-mix\(in oklab, var\(--primary\) 12%, var\(--background\)\)/
    )
    expect(root).toMatch(/--selected-foreground:\s*var\(--primary\)/)
    expect(dark).toMatch(
      /--selected:\s*color-mix\(in oklab, var\(--primary\) 24%, var\(--background\)\)/
    )
    expect(dark).toMatch(/--selected-foreground:\s*oklch\(0\.85 0\.06 293\)/)
  })

  it("kit components do not use chart-1..5", () => {
    const offenders = srcModules()
      .filter(([, source]) =>
        /(?:bg|text|fill|stroke|border)-chart-[1-5]\b|--chart-[1-5]\b/.test(
          source
        )
      )
      .map(([file]) => file)
    expect(offenders).toEqual([])
  })

  it("collapses extra pagination pages from one keeper list and item size", () => {
    const css = readRepoFile("theme.css")
    const block = css.slice(
      css.indexOf("Pagination that no longer fits"),
      css.indexOf('[data-slot="card"]')
    )
    expect(block).toContain("n * 2.5rem")
    expect(block).toContain("size-9")
    expect(block).toContain("gap-1")
    expect(block).toContain(":nth-last-child(2)")
    expect(block).toContain('[data-slot="pagination-ellipsis"]')
    expect(block).toMatch(/@container pagination \(width < 7\.5rem\)/)
    expect(block).toMatch(/@container pagination \(width < 10rem\)/)
    expect(block).toMatch(/@container pagination \(width < 30rem\)/)
    expect(block).not.toContain(":not(:has(> li:nth-child(5)))")
  })

  it("overrides Sonner toast CSS with tokens instead of important", () => {
    const css = readRepoFile("theme.css")
    const start = css.indexOf("Sonner injects unlayered CSS")
    expect(start).toBeGreaterThan(-1)
    const block = css.slice(start)
    expect(block).toContain(
      "box-shadow: var(--tw-ring-offset-shadow), var(--tw-ring-shadow)"
    )
    expect(block).toContain("background-color: var(--color-popover)")
    expect(block).toContain("border-color: var(--color-border)")
    expect(block).toContain("color: var(--color-muted-foreground)")
    expect(block).toContain("width: 100%")
    expect(block).not.toContain("!important")
  })
})
