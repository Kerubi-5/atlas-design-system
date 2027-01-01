import { useId, type ComponentProps } from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useArgs } from "storybook/preview-api"
import { Textarea } from "../../src/textarea.js"
import { Label } from "../../src/label.js"
import { usePlaygroundText } from "../src/lib/playground-text.js"

/**
 * Text state lives here, not in the story function: a state update there
 * re-runs the story function outside Storybook's render, and `useArgs`
 * throws.
 */
function TextareaPlayground({
  args,
  updateArgs,
}: {
  args: ComponentProps<typeof Textarea>
  updateArgs: (next: { value: string }) => void
}) {
  const id = useId()
  const text = usePlaygroundText(
    typeof args.value === "string" ? args.value : "",
    updateArgs
  )
  return (
    <div className="grid max-w-md gap-2">
      <Label htmlFor={id}>Notes</Label>
      <Textarea {...args} id={id} {...text} />
    </div>
  )
}

const meta = {
  title: "Forms/Textarea",
  component: Textarea,
  args: {
    value: "Include last month.",
    placeholder: "Add notes",
    rows: 3,
    disabled: false,
  },
  argTypes: {
    value: { control: "text" },
    placeholder: { control: "text" },
    rows: { control: { type: "number", min: 1, max: 10 } },
    disabled: { control: "boolean" },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs()
    return <TextareaPlayground args={args} updateArgs={updateArgs} />
  },
} satisfies Meta<typeof Textarea>
export default meta
type Story = StoryObj<typeof meta>
export const Playground: Story = {}
export const Disabled: Story = { args: { disabled: true } }
