import { useEffect, useRef, useState, type ChangeEvent } from "react"

type TextField = HTMLInputElement | HTMLTextAreaElement

/**
 * Keep a Storybook playground field's text in React state so keystrokes are
 * not dropped. Binding `value` to args and calling `updateArgs` on every
 * change round-trips through the manager; a later keystroke is overwritten
 * when a stale args update lands. Controls can still set the value when the
 * field is not focused; the field pushes back on blur so the panel catches
 * up after typing.
 */
export function usePlaygroundText(
  argValue: string,
  updateArgs: (next: { value: string }) => void
) {
  const [value, setValue] = useState(argValue)
  const valueRef = useRef(value)
  valueRef.current = value
  const focusedRef = useRef(false)

  useEffect(() => {
    if (!focusedRef.current) setValue(argValue)
  }, [argValue])

  return {
    value,
    onFocus() {
      focusedRef.current = true
    },
    onChange(event: ChangeEvent<TextField>) {
      setValue(event.target.value)
    },
    onBlur() {
      focusedRef.current = false
      updateArgs({ value: valueRef.current })
    },
  }
}
