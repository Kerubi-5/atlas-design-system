/**
 * Compile the kit for publish.
 *
 * TypeScript's `removeComments` strips JSDoc from both `.js` and `.d.ts`.
 * Editors and agents read prop docs from `.d.ts`, so the first `tsc` keeps
 * comments on the declarations. size-limit then sums per-file brotli of
 * every compiled `.js` file; comments in those files cost budget and never run.
 * The second `tsc` overwrites only the JavaScript, without comments.
 */
import { spawnSync } from "node:child_process"

/**
 * Run `tsc` with extra CLI flags, inheriting stdio so type errors stay visible.
 *
 * @param {string[]} args Extra flags after the project tsconfig.
 */
function runTsc(args) {
  const result = spawnSync("tsc", args, { stdio: "inherit" })
  if (result.status !== 0) {
    process.exit(result.status ?? 1)
  }
}

runTsc([])
runTsc(["--removeComments", "--declaration", "false"])
