import type * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../src/card.js"
import {
  CardContentPx0Story,
  FlexColumnCardsStory,
  FlushEdgeLabelStory,
  PlainCardTitleStory,
} from "../../stories/card-layout.js"

type Args = {
  title: string
  description: string
  body: string
  size: React.ComponentProps<typeof Card>["size"]
  flush: boolean
  phonePadding: React.ComponentProps<typeof Card>["phonePadding"]
}

const meta = {
  title: "Layout/Card",
  component: Card,
  args: {
    title: "Profile",
    description: "Shared card chrome with square corners.",
    body: "Body that must not collapse to a title strip.",
    size: "default",
    flush: false,
    phonePadding: "default",
  },
  argTypes: {
    title: { control: "text" },
    description: { control: "text" },
    body: { control: "text" },
    size: { control: "select" },
    flush: { control: "boolean" },
    phonePadding: { control: "select", options: ["default", "sm"] },
  },
  render: (args) => (
    <Card
      size={args.size}
      flush={args.flush}
      phonePadding={args.phonePadding}
      className="max-w-md"
    >
      <CardHeader>
        <CardTitle>{args.title}</CardTitle>
        <CardDescription>{args.description}</CardDescription>
      </CardHeader>
      <CardContent>{args.body}</CardContent>
    </Card>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}
export const FlexColumn: Story = {
  render: () => <FlexColumnCardsStory />,
  parameters: { controls: { disable: true } },
}
export const FullBleed: Story = {
  render: () => <CardContentPx0Story />,
  parameters: { controls: { disable: true } },
}
export const FlushEdge: Story = {
  render: () => <FlushEdgeLabelStory />,
  parameters: { controls: { disable: true } },
}
export const PlainTitle: Story = {
  render: () => <PlainCardTitleStory />,
  parameters: { controls: { disable: true } },
}
