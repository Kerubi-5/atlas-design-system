import { CodeBlock } from "../src/code-block.js"

/** A feed URL long enough to scroll at any width. */
export const feedUrl =
  "https://example.com/api/calendar/feed.ics?calendar=demo-team-planning&range=next-90-days&include=tasks,events,reminders&format=ics"

const payload = JSON.stringify(
  {
    id: "evt_1024",
    type: "task.updated",
    actor: "demo-agent",
    changes: Object.fromEntries(
      Array.from({ length: 12 }, (_, index) => [
        `field_${index + 1}`,
        { from: null, to: `A longer example value number ${index + 1}` },
      ])
    ),
  },
  null,
  2
)

/** A one-line value that scrolls sideways. */
export function OneLineCodeBlockStory() {
  return (
    <div className="max-w-md">
      <CodeBlock aria-label="Calendar feed URL" copyable>
        {feedUrl}
      </CodeBlock>
    </div>
  )
}

/** Pretty-printed JSON with the app's height cap. */
export function MultilineCodeBlockStory() {
  return (
    <div className="max-w-md">
      <CodeBlock
        multiline
        copyable
        aria-label="Event payload"
        className="max-h-48"
      >
        {payload}
      </CodeBlock>
    </div>
  )
}
