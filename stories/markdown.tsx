import { FormMarkdownField } from "../src/form/markdown-field.js"
import { Markdown } from "../src/markdown.js"

import { useDemoField } from "./fields.js"

const SAMPLE = `## Notes

Use **bold** text and a [safe link](https://example.com).

- First item
- Second item

| Range | Label |
| --- | --- |
| 0–2 | Low |
| 2+ | High |
`

const WIDE_SAMPLE = `Run this once per clone:

\`\`\`
npm ci
npm run build && npm run test:coverage && npm run test:a11y --prefix site
\`\`\`

| Setting | Default | Example |
| --- | --- | --- |
| ATLAS_EXPORT_DIRECTORY | release_artifacts | quarterly_statements |
`

/** Sanitized GFM with token styles, not a typography plugin. */
export function MarkdownStory() {
  return <Markdown className="max-w-lg" content={SAMPLE} />
}

/** Long code and wide tables scroll on their own, by keyboard too. */
export function MarkdownOverflowStory() {
  return <Markdown className="max-w-xs" content={WIDE_SAMPLE} />
}

/** Write / preview markdown field. */
export function FormMarkdownFieldStory() {
  const notes = useDemoField("notes", SAMPLE)
  return (
    <div className="max-w-lg">
      <FormMarkdownField field={notes} label="Notes" />
    </div>
  )
}
