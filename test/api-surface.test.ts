import { resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { describe, expect, it } from "vitest"

import { publicModules } from "./repo-files.js"

/**
 * The 1.0 contract, frozen. Every runtime export of every package entry is
 * recorded in `__snapshots__/api-surface.test.ts.snap`. A failure here
 * means the public API changed: adding an export is fine (update the
 * snapshot with `npx vitest run -u` and note it in the changelog); renaming
 * or removing one is breaking and must follow the deprecation steps in
 * CONTRIBUTING.md. Runs against `dist/`, which is what npm ships.
 */
const root = resolve(import.meta.dirname, "..")

describe("public API surface", () => {
  it("lists every runtime export per entry point", async () => {
    const surface: Record<string, string[]> = {}
    for (const name of publicModules().keys()) {
      const file = resolve(root, `dist/${name}.js`)
      const mod = await import(pathToFileURL(file).href)
      surface[`./${name}`] = Object.keys(mod).sort()
    }
    expect(surface).toMatchSnapshot()
  })
})
