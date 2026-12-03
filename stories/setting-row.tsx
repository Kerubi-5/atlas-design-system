import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../src/select.js"
import { SettingRow, settingRowDescriptionId } from "../src/setting-row.js"
import { Switch } from "../src/switch.js"

/** A single preference row with a switch. */
export function SettingRowStory() {
  return (
    <SettingRow
      htmlFor="weekly-digest"
      title="Weekly digest"
      description="Email a summary every Monday."
      control={
        <Switch
          id="weekly-digest"
          defaultChecked
          aria-describedby={settingRowDescriptionId("weekly-digest")}
        />
      }
    />
  )
}

/** Settings list: a switch and a select, stacked on small screens. */
export function SettingRowListStory() {
  return (
    <ul className="max-w-lg divide-y border-y">
      <li className="py-3">
        <SettingRow
          htmlFor="weekly-digest-list"
          title="Weekly digest"
          description="Email a summary every Monday."
          control={
            <Switch
              id="weekly-digest-list"
              defaultChecked
              aria-describedby={settingRowDescriptionId("weekly-digest-list")}
            />
          }
        />
      </li>
      <li className="py-3">
        <SettingRow
          htmlFor="time-zone"
          title="Time zone"
          description="Used for reminders and the calendar."
          control={
            <Select defaultValue="utc">
              <SelectTrigger
                id="time-zone"
                className="w-full sm:w-56"
                aria-describedby={settingRowDescriptionId("time-zone")}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="utc">UTC</SelectItem>
                <SelectItem value="manila">Asia/Manila</SelectItem>
              </SelectContent>
            </Select>
          }
        />
      </li>
    </ul>
  )
}

/** Nested actions under the row, with the control still on the trailing edge. */
export function SettingRowExtraStory() {
  return (
    <SettingRow
      htmlFor="calendar-access"
      title="Calendar"
      description="Read and write events."
      control={
        <Select defaultValue="write">
          <SelectTrigger
            id="calendar-access"
            className="w-full sm:w-44"
            aria-describedby={settingRowDescriptionId("calendar-access")}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">No access</SelectItem>
            <SelectItem value="read">Read only</SelectItem>
            <SelectItem value="write">Read and write</SelectItem>
          </SelectContent>
        </Select>
      }
    >
      <p className="mt-3 text-xs text-muted-foreground">
        Choose actions under Custom when a preset is not enough.
      </p>
    </SettingRow>
  )
}
