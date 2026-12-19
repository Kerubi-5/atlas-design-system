import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"

/**
 * The kit's own files, for tests that check source text rather than
 * behavior (shared styles, layers, theme.css rules).
 */
const repoRoot = path.resolve(import.meta.dirname, "..")

/** A file's text, by its path from the repo root (`"theme.css"`). */
export function readRepoFile(file: string) {
  return readFileSync(path.join(repoRoot, file), "utf8")
}

/**
 * Every module in `src/` as `[file, source]`, `file` relative to `src/`
 * with the platform separator (`internal/math.ts`).
 */
export function srcModules() {
  return readdirSync(path.join(repoRoot, "src"), {
    recursive: true,
    encoding: "utf8",
  })
    .filter((file) => /\.tsx?$/.test(file) && !file.endsWith(".d.ts"))
    .map((file) => [file, readRepoFile(path.join("src", file))] as const)
}

/** A `src/` file's module name, as in an import path (`form/text-field`). */
export function moduleName(file: string) {
  return file
    .replace(/\.tsx?$/, "")
    .split(path.sep)
    .join("/")
}

/**
 * The package's public entries, name → absolute source file: every `src/`
 * module that package.json's `"./*"` export reaches, minus its `null` entries
 * (`internal/` and the shells kept beside their owners).
 */
export function publicModules() {
  const { exports } = JSON.parse(readRepoFile("package.json")) as {
    exports: Record<string, unknown>
  }
  const blocked = Object.keys(exports)
    .filter((key) => exports[key] === null)
    .map((key) => key.slice(2))
  const isBlocked = (name: string) =>
    blocked.some((key) =>
      key.endsWith("/*") ? name.startsWith(key.slice(0, -1)) : name === key
    )
  return new Map(
    srcModules()
      .map(([file]) => [moduleName(file), path.join(repoRoot, "src", file)])
      .filter(([name]) => !isBlocked(name!))
      .sort(([a], [b]) => a!.localeCompare(b!)) as [string, string][]
  )
}
