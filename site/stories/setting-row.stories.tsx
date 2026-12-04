import type { Meta, StoryObj } from "@storybook/react-vite"

import { SettingRow, settingRowDescriptionId } from "../../src/setting-row.js"
import { Switch } from "../../src/switch.js"
import {
  SettingRowExtraStory,
  SettingRowListStory,
  SettingRowStory,
} from "../../stories/setting-row.js"

const meta = {
  title: "Layout/Setting row",
  component: SettingRow,
  args: {
    htmlFor: "weekly-digest",
    title: "Weekly digest",
    description: "Email a summary every Monday.",
  },
  argTypes: {
    htmlFor: { control: "text" },
    title: { control: "text" },
    description: { control: "text" },
    control: { table: { disable: true } },
    children: { table: { disable: true } },
  },
  render: (args) => (
    <SettingRow
      {...args}
      control={
        <Switch
          id={args.htmlFor}
          defaultChecked
          aria-describedby={settingRowDescriptionId(args.htmlFor)}
        />
      }
    />
  ),
} satisfies Meta<typeof SettingRow>
export default meta
type Story = StoryObj<typeof meta>
export const Playground: Story = {}
export const Example: Story = {
  render: () => <SettingRowStory />,
  parameters: { controls: { disable: true } },
}
export const Rows: Story = {
  render: () => <SettingRowListStory />,
  parameters: { controls: { disable: true } },
}
export const Extra: Story = {
  render: () => <SettingRowExtraStory />,
  parameters: { controls: { disable: true } },
}
