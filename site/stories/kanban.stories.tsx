import type { Meta, StoryObj } from "@storybook/react-vite"

import {
  KanbanFiveColumnStory,
  KanbanSkeletonStory,
  KanbanStory,
} from "../../stories/kanban.js"

const meta = {
  title: "Data display/Kanban",
  parameters: { controls: { disable: true } },
} satisfies Meta
export default meta
type Story = StoryObj<typeof meta>
export const Board: Story = { render: () => <KanbanStory /> }
export const CardActions: Story = { render: () => <KanbanStory /> }
export const Loading: Story = { render: () => <KanbanSkeletonStory /> }
export const FiveColumns: Story = { render: () => <KanbanFiveColumnStory /> }
export const Rail: Story = { render: () => <KanbanStory withFinish /> }
