import path from "node:path"

import { describe, expect, it } from "vitest"

import {
  ariaDisabledState,
  choiceHitArea,
  controlSize,
  controlText,
  disabledState,
  fieldSurface,
  focusRing,
  hitArea44,
  inlineIcon,
  invalidState,
  listboxScroll,
  optionState,
  plainLabelText,
  quietTextHover,
  sectionLabel,
  selectedState,
} from "../src/internal/styles.js"

import { srcModules } from "./repo-files.js"

/**
 * Shared states live once, in `src/internal/styles.ts`. A component that
 * types one by hand drifts: before this test, Toggle's invalid state had no
 * ring and a destructive Badge drew a translucent focus ring.
 */
const sources = srcModules()
const components = sources.filter(([file]) => !file.startsWith("internal"))

const retyped: Array<[string, RegExp, string]> = [
  [
    "focus ring",
    // Under any focus variant, including `has-focus-visible:`, and under a
    // `group-data-*:` state that stands in for focus.
    /(?<![\w-])(?:(?:has|group|peer)-)?focus(?:-visible|-within)?:(?:border-ring|ring-ring|ring-2)\b|group-data-\[[^\]]+\](?:\/[\w-]+)?:(?:border-ring|ring-ring|ring-2)\b/,
    "focusRing or focusRingWithin",
  ],
  ["invalid state", /aria-invalid:(?:border|ring)-destructive/, "invalidState"],
  [
    "disabled state",
    /(?<![\w-])disabled:opacity-50|data-disabled:opacity-50/,
    "disabledState or dataDisabledState",
  ],
  ["field surface", /border border-input bg-background px-3/, "fieldSurface"],
  [
    "selected chrome",
    /(?:hover|aria-expanded|aria-pressed|aria-checked|data-on|has-data-checked|data-\[active=true\]|data-\[state=(?:on|"?active"?|checked)\]):bg-selected/,
    "selectedState",
  ],
  ["option highlight bar", /inset_2px_0_0_var\(--color-ring\)/, "optionState"],
  ["aria-disabled state", /aria-disabled:opacity-50/, "ariaDisabledState"],
  ["choice hit area", /after:-inset-x-3 after:-inset-y-2/, "choiceHitArea"],
  ["44px hit area", /after:size-11/, "hitArea44"],
  [
    "control size padding",
    /has-data-\[icon=inline-end\]:pr-[345] has-data-\[icon=inline-start\]:pl-[345]/,
    "controlSize",
  ],
  [
    "section label",
    /text-xs font-semibold tracking-widest text-muted-foreground uppercase/,
    "sectionLabel",
  ],
  [
    "label text",
    /text-xs font-semibold (?:tracking-wide )?uppercase/,
    "labelText",
  ],
  [
    "plain label text",
    /text-sm font-medium tracking-normal normal-case/,
    "plainLabelText",
  ],
  [
    "control text",
    /font-semibold tracking-widest whitespace-nowrap uppercase/,
    "controlText",
  ],
  [
    "inline icon size",
    /\[&_svg:not\(\[class\*='size-'\]\)\]:size-3/,
    "inlineIcon",
  ],
  [
    "brand text hover",
    /hover:text-selected-foreground focus-visible:text-selected-foreground/,
    "quietTextHover",
  ],
  [
    "link text",
    /text-selected-foreground underline underline-offset-4/,
    "linkText",
  ],
  ["listbox scroll frame", /max-h-60 overflow-y-auto/, "listboxScroll"],
  [
    "description text",
    /text-sm leading-relaxed text-muted-foreground/,
    "descriptionText",
  ],
  [
    "anchored panel",
    /overlaySurface,\s*overlaySideSlide,\s*overlayFadeZoom/,
    "anchoredPanel",
  ],
  [
    "overlay surface",
    /bg-popover text-popover-foreground shadow-md ring-1/,
    "overlaySurface",
  ],
  [
    "overlay side slide",
    /data-\[side=bottom\]:slide-in-from-top-2/,
    "overlaySideSlide",
  ],
  [
    "overlay fade",
    /data-(?:open|\[state=open\]):animate-in data-(?:open|\[state=open\]):fade-in-0/,
    "overlayFade or overlayFadeZoom",
  ],
  [
    "option row",
    /cursor-default items-center gap-2(?:\.5)? rounded-none py-2/,
    "optionRow",
  ],
  [
    "menu label",
    /text-xs font-semibold tracking-wider text-muted-foreground uppercase/,
    "menuLabel",
  ],
]

describe("shared state classes", () => {
  it("finds the components", () => {
    expect(components.length).toBeGreaterThan(40)
  })

  for (const [what, pattern, shared] of retyped) {
    it(`no component retypes the ${what} (use ${shared})`, () => {
      const offenders = components
        .filter(([, source]) => pattern.test(source))
        .map(([file]) => file)
      expect(offenders).toEqual([])
    })
  }

  it("no component uses hardcoded micro font sizes", () => {
    const offenders = components
      .filter(([, source]) => /text-\[(?:10px|0\.625rem)\]/.test(source))
      .map(([file]) => file)
    expect(offenders).toEqual([])
  })

  it("no module but internal/math retypes clamp", () => {
    const offenders = sources
      .filter(
        ([file, source]) =>
          file !== path.join("internal", "math.ts") &&
          /Math\.(min|max)\([^()]*Math\.(?!\1)(?:min|max)\(/.test(source)
      )
      .map(([file]) => file)
    expect(offenders).toEqual([])
  })

  it("keeps each shared state complete", () => {
    expect(focusRing).toContain("focus-visible:ring-ring")
    expect(invalidState).toContain("aria-invalid:border-destructive")
    expect(disabledState).toContain("disabled:opacity-50")
    expect(fieldSurface).toContain("border-input")
    for (const chrome of Object.values(selectedState)) {
      expect(chrome).toMatch(/:border-selected-foreground/)
      expect(chrome).toMatch(/:bg-selected/)
      // The wash alone is about 1.2:1. Every selected state also sets the text.
      expect(chrome).toMatch(/:text-selected-foreground/)
    }
    expect(optionState.focus).toContain("--color-ring")
    expect(optionState.active).toContain("--color-ring")
    expect(ariaDisabledState).toContain("aria-disabled:pointer-events-none")
    expect(ariaDisabledState).toContain("aria-disabled:opacity-50")
    expect(choiceHitArea).toContain("after:absolute")
    expect(hitArea44).toContain("after:size-11")
    for (const size of Object.values(controlSize)) {
      expect(size).toMatch(/^h-\d+ px-\d+ /)
    }
    expect(sectionLabel).toContain("tracking-widest")
    expect(controlText).toContain("whitespace-nowrap")
    expect(inlineIcon.default).toContain("[&_svg]:shrink-0")
    expect(inlineIcon.default).toMatch(/:size-3\.5$/)
    expect(inlineIcon.sm).toMatch(/:size-3$/)
    expect(quietTextHover).toContain("focus-visible:text-selected-foreground")
    expect(listboxScroll).toContain("overflow-y-auto")
    expect(plainLabelText).toContain("tracking-normal")
    expect(plainLabelText).toContain("normal-case")
  })
})
