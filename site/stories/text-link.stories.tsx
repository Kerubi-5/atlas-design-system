import type { Meta, StoryObj } from "@storybook/react-vite"

import { TextLink } from "../../src/text-link.js"
import { TextLinkStory } from "../../stories/text-link.js"

const meta = {
  title: "Navigation/Text link",
  component: TextLink,
  args: { children: "Read the setup guide", href: "#setup" },
  argTypes: {
    children: { control: "text" },
    href: { control: "text" },
    asChild: { table: { disable: true } },
  },
} satisfies Meta<typeof TextLink>
export default meta
type Story = StoryObj<typeof meta>
export const Playground: Story = {}
export const InSentence: Story = {
  render: () => <TextLinkStory />,
  parameters: { controls: { disable: true } },
}
