import type { Meta, StoryObj } from "@storybook/react-vite"

import { CodeBlock } from "../../src/code-block.js"
import {
  MultilineCodeBlockStory,
  OneLineCodeBlockStory,
  feedUrl,
} from "../../stories/code-block.js"

const meta = {
  title: "Data display/Code block",
  component: CodeBlock,
  args: {
    "aria-label": "Calendar feed URL",
    children: feedUrl,
    multiline: false,
    copyable: false,
    className: "max-w-md",
  },
  argTypes: {
    "aria-label": { control: "text" },
    children: { control: "text" },
    multiline: { control: "boolean" },
    copyable: { control: "boolean" },
    className: { control: "text" },
  },
} satisfies Meta<typeof CodeBlock>
export default meta
type Story = StoryObj<typeof meta>
export const Playground: Story = {}
export const OneLine: Story = {
  render: () => <OneLineCodeBlockStory />,
  parameters: { controls: { disable: true } },
}
export const Multiline: Story = {
  render: () => <MultilineCodeBlockStory />,
  parameters: { controls: { disable: true } },
}
