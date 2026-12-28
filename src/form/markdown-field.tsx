"use client"

import { lazy, Suspense, useState } from "react"

import { Spinner } from "../spinner.js"
import { Textarea } from "../textarea.js"
import { ToggleGroup, ToggleGroupItem } from "../toggle-group.js"
import { fieldNameProps } from "../internal/form-control.js"
import { fieldSurface } from "../internal/styles.js"
import { cn, onInputChange } from "../utils.js"

import { fieldAria, FormFieldShell, useFormField } from "./field-shell.js"
import type { TextFieldBaseProps } from "./text-field.js"

type Mode = "write" | "preview"

// The renderer (react-markdown + remark-gfm) is fetched the first time
// Preview is shown or hovered, so a form in Write mode stays light.
const loadMarkdown = () => import("../markdown.js")
const preloadMarkdown = () => void loadMarkdown()
const Markdown = lazy(() =>
  loadMarkdown().then((module) => ({ default: module.Markdown }))
)

/**
 * GFM body field: Write is a textarea, Preview is the sanitized Markdown
 * renderer. String-in/string-out — not a WYSIWYG document model.
 */
export function FormMarkdownField({
  field,
  label,
  description,
  placeholder = "Markdown supported",
  rows = 5,
  showError,
  submitted,
  required,
  className,
  fieldClassName,
  previewClassName,
}: TextFieldBaseProps & {
  /** Write textarea placeholder. Default "Markdown supported". */
  placeholder?: string
  /** Write textarea rows. Default 5. */
  rows?: number
  /** Classes for the Preview surface, e.g. a taller `min-h-40`. */
  previewClassName?: string
}) {
  const { id, errorText } = useFormField(field.state.meta, {
    submitted,
    showError,
  })
  const [mode, setMode] = useState<Mode>("write")
  const onChange = onInputChange(field.handleChange)
  const trimmed = field.state.value.trim()

  function handleModeChange(value: string) {
    if (value === "write" || value === "preview") setMode(value)
  }

  return (
    <FormFieldShell
      id={id}
      label={label}
      description={description}
      errorText={errorText}
      labelFor={mode === "write"}
      required={required}
      className={fieldClassName}
      labelAction={
        <ToggleGroup
          type="single"
          value={mode}
          onValueChange={handleModeChange}
          variant="outline"
          size="sm"
          spacing={0}
          aria-label={`${label} mode`}
        >
          <ToggleGroupItem value="write">Write</ToggleGroupItem>
          <ToggleGroupItem
            value="preview"
            onPointerEnter={preloadMarkdown}
            onFocus={preloadMarkdown}
          >
            Preview
          </ToggleGroupItem>
        </ToggleGroup>
      }
    >
      {mode === "write" ? (
        <Textarea
          id={id}
          {...fieldNameProps(field.name)}
          value={field.state.value}
          onChange={onChange}
          onBlur={field.handleBlur}
          placeholder={placeholder}
          rows={rows}
          required={required}
          className={className}
          {...fieldAria(id, errorText, { description })}
        />
      ) : (
        <div
          data-slot="form-markdown-preview"
          className={cn(fieldSurface, "min-h-16", previewClassName)}
          aria-live="polite"
        >
          {trimmed ? (
            <Suspense fallback={<Spinner aria-label="Loading preview" />}>
              <Markdown content={trimmed} />
            </Suspense>
          ) : (
            <p className="text-sm text-muted-foreground">Nothing to preview</p>
          )}
        </div>
      )}
    </FormFieldShell>
  )
}
