import { useId, type ComponentProps } from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useArgs } from "storybook/preview-api"

import { Input } from "../../src/input.js"
import { Label } from "../../src/label.js"
import { usePlaygroundText } from "../src/lib/playground-text.js"

/**
 * Text state lives here, not in the story function: a state update there
 * re-runs the story function outside Storybook's render, and `useArgs`
 * throws.
 */
function InputPlayground({
  args,
  updateArgs,
}: {
  args: ComponentProps<typeof Input>
  updateArgs: (next: { value: string }) => void
}) {
  const id = useId()
  const text = usePlaygroundText(
    typeof args.value === "string" ? args.value : "",
    updateArgs
  )
  return (
    <div className="grid max-w-md gap-2">
      <Label htmlFor={id}>Title</Label>
      <Input {...args} id={id} {...text} />
    </div>
  )
}

const meta = {
  title: "Forms/Input",
  component: Input,
  args: {
    value: "Q4 export",
    placeholder: "Enter a title",
    disabled: false,
    type: "text",
    "aria-invalid": false,
  },
  argTypes: {
    value: { control: "text" },
    placeholder: { control: "text" },
    type: {
      control: "select",
      options: ["text", "email", "password", "number", "search"],
    },
    disabled: { control: "boolean" },
    "aria-invalid": { control: "boolean" },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs()
    return <InputPlayground args={args} updateArgs={updateArgs} />
  },
} satisfies Meta<typeof Input>
export default meta
type Story = StoryObj<typeof meta>
export const Playground: Story = {}
export const Invalid: Story = { args: { "aria-invalid": true } }
export const Disabled: Story = { args: { disabled: true } }
