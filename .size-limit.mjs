// Size budgets for what apps ship: each compiled module minified on its own
// by esbuild, then brotli-compressed. Imports stay imports, so dependencies
// and peers are not counted.
const minifyEachFile = (config) => ({
  ...config,
  bundle: false,
  // esbuild takes `external` only when bundling.
  external: [],
  // size-limit keys results by file name, and two modules share one
  // (nav-link and next/nav-link); the hash keeps both in the total.
  entryNames: "[dir]/[name]-[hash]",
})

export default [
  { name: "Whole kit (every module)", path: "dist/**/*.js", limit: "52 kB" },
  { name: "kanban", path: "dist/kanban.js", limit: "3.4 kB" },
  { name: "chart", path: "dist/chart.js", limit: "1.75 kB" },
  { name: "combobox", path: "dist/combobox.js", limit: "1.55 kB" },
].map((check) => ({ ...check, modifyEsbuildConfig: minifyEachFile }))
