import { execFileSync } from "node:child_process"
import path from "node:path"

import { describe, expect, it } from "vitest"

import { readRepoFile } from "./repo-files.js"

// The shared doc checker (CI, and the commit hook via .check-links.json) checks links,
// anchors, and repeated text. It has no rule for vague link text.
describe("Markdown docs", () => {
  it("name where each link goes, not 'here' or 'read more'", () => {
    const files = execFileSync("git", ["ls-files", "*.md"], {
      cwd: path.resolve(import.meta.dirname, ".."),
      encoding: "utf8",
    })
      .split("\n")
      .filter(Boolean)
    expect(files).toContain("COMPONENTS.md")
    const vague = files.flatMap((file) =>
      [
        ...readRepoFile(file).matchAll(
          /\[(here|click here|read more|more)\][([]/gi
        ),
      ].map((match) => `${file}: [${match[1]}]`)
    )
    expect(vague).toEqual([])
  })
})
