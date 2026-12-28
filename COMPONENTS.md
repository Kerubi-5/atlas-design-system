# Component guide

Import each module from `atlas-react-kit/<subpath>`. Primitives preserve the
underlying element or Radix props, including `className`, alongside their options.
Form helpers and `TableBodySkeleton` accept only their documented props. There is
no root component barrel.

For installation, see [README.md](./README.md); for styling and accessibility,
see [DESIGN_RULES.md](./DESIGN_RULES.md).

For LLM-assisted implementation of patterns this kit does not export, use
[COSS UI](https://coss.com/ui) as a reference before building a component from
scratch. Its Base UI catalog includes input groups, number fields, OTP fields,
drawers, and segmented controls. COSS is a separate library; its components
are not Atlas exports.

## Optional peer dependencies <a id="optional-peer-dependencies"></a>

Core entries need only the kit. These feature entries need an extra install
(same version ranges as the kit's optional peers). `Toaster` also reads the
theme from `next-themes`, so toast consumers install that too.

| Entry points                                                                                           | Extra install                                     |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| `calendar`, `date-picker`, `date-time-picker`, `form/date-picker-field`, `form/date-time-picker-field` | `npm i react-day-picker@^10.0.1 date-fns@^4.4.0`  |
| `markdown`, `form/markdown-field`                                                                      | `npm i react-markdown@^10.1.0 remark-gfm@^4.0.1`  |
| `kanban`                                                                                               | `npm i @dnd-kit/react@^0.4.0 @dnd-kit/dom@^0.4.0` |
| `theme-provider`                                                                                       | `npm i next-themes@^0.4.6`                        |
| `toast`                                                                                                | `npm i sonner@^2.0.7 next-themes@^0.4.6`          |
| `next/nav-link`, `next/period-stepper`, `next/tabs-nav-link`                                           | `npm i next@^16.0.0`                              |

## Components <a id="components"></a>

One section per component: each import subpath with its main exports and options, then when to use it, when not to, and accessibility notes. Props not listed here are in the type declarations, `dist/<subpath>.d.ts`. `theme.css` is the Tailwind 4 theme; setup is in the [README](./README.md).

### Accordion <a id="accordion"></a>

- `accordion`: `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent`; Radix `type` `single` (with `collapsible`) or `multiple`

**Use for** stacked sections people open one at a time: FAQs, grouped settings, long forms split into parts.

**Not for** navigation between views (use `Tabs`) or content everyone needs to see (keep it visible).

**Accessibility** Each trigger is a button with `aria-expanded`; keep trigger text short and descriptive.

### Alert <a id="alert"></a>

- `alert`: `Alert`, `AlertTitle`, `AlertDescription`, `alertVariants`; `variant` `default`, `success`, `warning`, `destructive`; tone on title and icon, body stays muted; destructive is `role="alert"`

**Use for** a message about the page or a section that should stay visible: a failed save, a trial ending, a sync warning.

**Not for** brief confirmations (use [Toast](./COMPONENTS.md#toast)) or field errors (use [FieldError](./COMPONENTS.md#field) under the field).

**Accessibility** Destructive alerts are `role="alert"` and are announced; others are `role="status"`. Write a short title and a description that says what to do next.

### Avatar <a id="avatar"></a>

- `avatar`: `Avatar`, `AvatarImage`, `AvatarFallback`; `size` `sm`, `default`, `lg`; round by design

**Use for** a person or workspace next to their name: comment authors, assignees, account menus.

**Not for** decorative images or logos inside content.

**Accessibility** Give `AvatarImage` an `alt` unless the name is already shown next to it (then use `alt=""`). The fallback shows initials while the image loads or if it fails.

### Badge <a id="badge"></a>

- `badge`: `Badge`, `badgeVariants`; `variant`, `tone` (`neutral` default, `success`, `warning`, `destructive`; only `variant="soft"` reads it), `asChild`

**Use for** short status or category labels: Paid, Pending, Beta. Status chips take their variant and tone from [Tokens](./DESIGN_RULES.md#tokens).

**Not for** actions (use `Button`) or long text.

**Accessibility** Don't rely on color alone: the word carries the meaning.

### Breadcrumb <a id="breadcrumb"></a>

- `breadcrumb`: `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink` (`asChild` for router links), `BreadcrumbPage` (`aria-current`), `BreadcrumbSeparator`, `BreadcrumbEllipsis`

**Use for** showing where a page sits in a hierarchy of three or more levels, with links back up.

**Not for** step-by-step flows or a flat app with one level.

**Accessibility** The last item is `BreadcrumbPage` (plain text with `aria-current="page"`), not a link. Pass `asChild` to use your router's link.

### Button <a id="button"></a>

- `button`: `Button`, `buttonVariants`, `quietButtonInteraction`; `variant`, `size`, `asChild`; `pending` disables the button, sets `aria-busy`, and shows a `Spinner` before the unchanged label; disabled `default`, `secondary`, and `destructive` stay fully opaque (`bg-muted` + `text-muted-foreground`) instead of `opacity-50`

**Use for** actions. `default` for the main action in an area, `outline` or `ghost` for secondary actions, `destructive` for deleting, `link` for an inline action that reads like a link.

**Not for** navigation to another page (use a link; `asChild` can style one as a button).

**Accessibility** Label with a verb ("Save order"). While the action runs, set `pending` and keep the label. Disabled filled variants keep readable contrast on a muted surface; outline, ghost, and link still dim. Name icon-only buttons as [Accessibility](./DESIGN_RULES.md#accessibility) says, and add a `Tooltip` for sighted users.

### Calendar <a id="calendar"></a>

- `calendar`: `Calendar`, `CalendarDayButton`; React Day Picker props and `buttonVariant`

**Use for** an always-visible month grid, such as a scheduling sidebar.

**Not for** a form field (use [DatePickerButton](./COMPONENTS.md#date-picker), which opens this calendar in a popover).

**Accessibility** Arrow keys move between days. Day names include the visible number ("Tuesday, October 27, 2026").

### Card <a id="card"></a>

- `card`: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter`; `Card` supports `flush` and `phonePadding` (`default` keeps the `size` padding at every width; `sm` uses the small card padding below `sm` and `size` from `sm` up; ignored when `flush`); `CardTitle as="h2"` (up to `h4`) makes it a section heading; `CardTitle variant` is `default` (uppercase, tracked) or `plain` (sentence case, no tracking); root uses `min-h-min shrink-0` so flex columns do not collapse it, and `min-w-0` so nested tables scroll; a direct `img` clips to the card box, other flush children do not; `CardContent className="px-0"` overrides padding without `!`

**Use for** grouping related content and actions into one surface. `flush` lets a table or list run edge to edge; `CardTitle variant="plain"` suits titles that should read as words.

**Not for** every section of a page; too many cards turn a layout into boxes.

**Accessibility** Use a real heading inside when the card starts a section (`CardTitle as="h1"` or your own heading). An `aria-label` or `aria-labelledby` needs a `role` that can have a name, such as `region`, `group`, or `article`; without one, `Card` leaves the name off.

### Chart <a id="chart"></a>

- `chart`: `useChartFrame(height, { padding? })` (`{ frame, plotProps }`: a frame as wide as the chart's box; spread `plotProps` on the `<svg>`'s unpadded parent), `chartFrame(height, { width?, padding? })` (the frame alone: `left`, `right`, `top`, `bottom`, `plotWidth`, `plotHeight`, `viewBox`; at a fixed width its labels shrink with the chart on phones), `niceCeil`, `niceTicks`, `scaleLinear`, `linePath`, `roundedTopBarPath`, `compactNumber`, `indexAtPlotX`, `stepIndex`, `useChartScrub({ frame, steps, min, max })` (pointer and arrow-key crosshair; Escape clears), `ChartYAxisGrid` (`frame`, `yMax`, optional `tickCount`, `format`; by default 4 or 5 steps, whichever the labels show exactly), `ChartTooltip` (`xPct`, `yPct`; `role="status"`; flips left past 55%), `ChartTooltipRow`, `ChartLegend`, `ChartLegendKey` (`swatchClassName`, `dashed`). No chart library; draw the series in your own `<svg>`.

**Use for** small SVG charts you draw yourself: `useChartFrame` sets the plot box, `ChartYAxisGrid` the axis, `useChartScrub` the crosshair, and `ChartTooltip` / `ChartLegend` the readout.

**Not for** dashboards that need zoom, brushing, or many chart types (use a charting library).

**Accessibility** Give the `<svg>` `role="img"`, a summary `aria-label`, and `tabIndex={0}`; arrow keys step the crosshair and the tooltip is a live status.

### Checkbox <a id="checkbox"></a>

- `checkbox`: `Checkbox`

**Use for** on/off choices submitted with a form, and multi-select lists.

**Not for** a setting that applies immediately (use `Switch`) or one choice from several (use `RadioGroup`).

**Accessibility** Pair with a `Label htmlFor`; the label is part of the click target.

### Choice fields <a id="choice-fields"></a>

- `form/checkbox-field`: `FormCheckboxField` (`checked`, `onCheckedChange(boolean)`, `label`, optional `description`, `controlPosition` `start` | `end`, `meta`, `fieldName`, `required`, `disabled`, `onBlur`) and `FormCheckboxGroupField<T>` (`label` as legend, `options` `{ value, label }[]`, `value: T[]`, `onValueChange` in option order, `className` lays out the options).
- `form/combobox-field`: `FormComboboxField`; every `Combobox` prop (but `id`) plus `label`, `description`, `meta`, `fieldName`, `required`; pass the field's `onBlur`.
- `form/toggle-group-field`: `FormToggleGroupField<T>`; one choice from `options` `{ value, label }[]` as a joined outline toggle group named by its label; `value` (`""` for none), `onValueChange(T)` (pressing the active item keeps it), optional `description`, `meta`, `fieldName`, `size` (`sm` default).

**Use for** form choices with the kit's label, hint, and error timing: `FormCheckboxField` for one boolean, `FormCheckboxGroupField` for several values, `FormToggleGroupField` for one of a few, `FormComboboxField` for one of many.

**Not for** a choice that acts at once outside a form, such as a view filter (use `ToggleGroup` directly).

**Accessibility** Groups are named by their label or legend, and errors are read with the control.

### Code block <a id="code-block"></a>

- `code-block`: `CodeBlock`; read-only monospace text, one line or `multiline`; required `aria-label`. Scrolls instead of wrapping and has no height of its own. `copyable` adds a button named "Copy <aria-label>"; an icon swap and a live "Copied" (or "Could not copy") message confirm it, so no `Toaster` is needed.

**Use for** text people read or copy by hand: an API token or feed URL, or with `multiline` a block such as pretty-printed JSON.

**Not for** code inside a sentence or Markdown (use `Markdown`), or anything editable (use `Input` or `Textarea`).

**Accessibility** `aria-label` is required. While the text overflows, the box joins the tab order and the arrow keys scroll it. Cap a tall block with `className` (`max-h-48`). With `copyable`, the button is named after the block and the result is announced.

### Color legend <a id="color-legend"></a>

- `color-legend`: `ColorLegend`; `title`, `items` as `{ color, range?, label }[]`, optional `caption`, `children`, `aria-label`, `className` (overlay chrome).

**Use for** a key next to a color scale: map bins, status ramps. Pass CSS colors the app owns.

**Not for** attribution, licenses, or overlay positioning; those stay in the app (`className` for chrome).

**Accessibility** Name the figure with `title` or `aria-label`. Don't rely on the swatch color alone; every item has a text label.

### Combobox <a id="combobox"></a>

- `combobox`: `Combobox`; `options` as `{ value, label }[]`, `value`, `onValueChange`; optional placeholder, search, empty text, `creatable`, `normalizeCreateValue` (query → value or `null`), `createLabel`; trigger matches Input/SelectTrigger chrome; keyboard highlight scrolls into view

**Use for** picking one value from a long or searchable list: timezones, currencies, countries. Set `creatable` when the search can become a new option (for example a 3-letter currency code the catalog does not have yet). Domain lists and validation stay in the app (`normalizeCreateValue`). Creating calls `onValueChange` like a selection.

**Not for** short lists of a handful of options (use [Select](./COMPONENTS.md#select)) or an always-visible filtered list (use [SearchPicker](./COMPONENTS.md#search-picker)). Creatable is still a picker: it does not turn Combobox into a text field.

**Accessibility** Name it with `Label htmlFor={id}` or `aria-label`; a combobox does not take its name from the selected value. The create row is a listbox option (`Create "PHP"`); Enter selects it like any other option.

### Date picker <a id="date-picker"></a>

- `date-picker`: `DatePickerButton`, `toDate`, `formatLocalDate`, and the kit's own `DateRange`, `DateMatcher`, `DateLike`, and `DatePickerCalendarProps` types (no Day Picker types); `mode` `"single"` (default) or `"range"`; single `value` is `Date` or `yyyy-MM-dd` (`clearable` adds a Clear row that emits `undefined`); range `value` is `{ from, to }`; trigger matches Input chrome; optional `numberOfMonths` (range default 1 below `md`, 2 at `md+`), `minDate` / `maxDate` (days outside are disabled), `side`, `aria-labelledby`, and `aria-describedby`; `onChange` is a deprecated alias of `onValueChange`

**Use for** a single date, or a from/to range with `mode="range"`, in a form. Set `clearable` when an empty value is a valid answer.

**Not for** dates people type faster than they click (birthdays years back may suit a text input).

**Accessibility** Label the trigger with `Label htmlFor`. Escape closes the popover and returns focus to the trigger.

### Date time picker <a id="date-time-picker"></a>

- `date-time-picker`: `DateTimePickerButton`, `resolveTimeStep`, `DEFAULT_TIME_STEP`; controlled `value` is `Date` or `null`; `onValueChange` emits `Date` or `null`; `onChange` is a deprecated alias of `onValueChange`

**Use for** a local date and time in one field (appointments, scheduled sends), instead of a native `datetime-local` input.

**Not for** a date alone (use [DatePickerButton](./COMPONENTS.md#date-picker)) or durations.

**Accessibility** Label the trigger with `Label htmlFor`; the time selects are labelled inside the popover.

### Dialog <a id="dialog"></a>

- `dialog`: `Dialog`, trigger, portal, overlay, content, close, header, footer, title, description; `DialogContent` supports `showCloseButton`

**Use for** a short task or confirmation that needs focus before the user continues.

**Not for** messages that don't need a decision (use an [Alert](./COMPONENTS.md#alert) or [Toast](./COMPONENTS.md#toast)) or long, multi-page flows.

**Accessibility** Always include `DialogTitle`; focus is trapped inside and returns to the trigger on close. Name confirm buttons after the action ("Delete order").

### Dropdown menu <a id="dropdown-menu"></a>

- `dropdown-menu`: `DropdownMenu` family (trigger, content, item, checkbox/radio items, label, separator, shortcut, sub menus); item `variant="destructive"` and `inset`

**Use for** a list of commands behind a button: row actions, overflow menus, account menus.

**Not for** choosing a form value (use [Select](./COMPONENTS.md#select) or [Combobox](./COMPONENTS.md#combobox)) or site navigation.

**Accessibility** Opens with Enter, Space, or Arrow Down; arrows move between items; typing jumps to an item. Name icon-only triggers as [Accessibility](./DESIGN_RULES.md#accessibility) says.

### Empty panel <a id="empty-panel"></a>

- `empty-panel`: `EmptyPanel`; required `children`; optional `size` (`sm`, `default`, `lg`; `md` is a deprecated alias of `default`), `muted`, `className`

**Use for** the space where a list, table, or widget will show content once there is some.

**Not for** errors (use [ErrorBoundary](./COMPONENTS.md#error-boundary) or an [Alert](./COMPONENTS.md#alert)) or loading (use [Skeleton](./COMPONENTS.md#skeleton)).

**Writing** Say what will appear and how to add the first item.

### Error boundary <a id="error-boundary"></a>

- `error-boundary`: `ErrorBoundary`, `ErrorFallback`; optional `message`; retry resets, reload refreshes the page

**Use for** wrapping a section that can fail independently so the rest of the page keeps working.

**Not for** expected empty or validation states.

**Accessibility** The fallback is `role="alert"` with Try again and Reload actions.

### Field <a id="field"></a>

- `field`: Field, label, legend, description, group, set, title, content, separator, error; `Field` supports `orientation` `vertical` (default), `horizontal`, or `responsive` (follows the FieldGroup container at `@md`, uppercase field labels).

**Use for** laying out a label, control, description, and error as one field, vertically or side by side.

**Not for** a settings list row with a sentence-case title and a trailing control (use [Setting row](./COMPONENTS.md#setting-row)).

**Accessibility** Point `FieldLabel htmlFor` at the control and use `FieldSet` with `FieldLegend` for groups of checkboxes or radios.

### Form fields <a id="form-fields"></a>

- `form/control-field`: `FormControlField`, type `FormControlProps`; `label`, optional `fieldName`, `description`, `required`, `meta`, `submitted`, `showError`; `children` renders the control from `{ id, data-field-name, aria-invalid, aria-describedby, aria-required }`
- `form/markdown-field`: `FormMarkdownField`; `field` is `TextFieldApi`; `label`, `description`, `placeholder`, `rows`, `showError`, `required`. Write / preview; preview uses `Markdown`.
- `form/text-field`: `FormTextField`, type `TextFieldApi`; controlled field, label, multiline, description, input constraints; `required` also marks the label
- `form/select-field`: `FormSelectField`; `value`, `onValueChange`, `label`, optional `description`, `fieldName` (for `focusFirstInvalid`), `meta`, placeholder, and `required`; select item children
- `form/date-picker-field`: `FormDatePickerField`; `value`, `onValueChange`, `label`, optional `description`, `fieldName`, `meta`, placeholder, `required`, `clearable` (a Clear row that emits `undefined`), `minDate` / `maxDate`, and `className` (forwarded to the trigger)
- `form/date-time-picker-field`: `FormDateTimePickerField`; `value` is `Date` or `null`; `onValueChange` emits `Date` or `null`; optional `description`, `fieldName`, `meta`, placeholder, `timeStep`, `required`, `minDate` / `maxDate`, and `className` (forwarded to the trigger)
- `form/field-error`: `FormFieldError` (optional `id`), `getFieldErrorMessage`; `FieldError` is its deprecated name, removed in 2.0; types `FieldErrorMessage`, `FieldMetaState`, `ErrorTimingProps`
- `form/focus-first-invalid`: `focusFirstInvalid(formId)`: an `onSubmitInvalid` handler that focuses the first control in the form whose field has errors, matched by the control's `data-field-name` (`field.name` for the text and Markdown fields, the `fieldName` prop on the others) and never outside that form; type `InvalidSubmitEvent`
- `form/feedback-field`: `FormFeedbackField`; nullable `message`

**Use for** a labelled field with hint and error text: `FormTextField`, `FormSelectField`, `FormDatePickerField`, `FormDateTimePickerField`, or `FormMarkdownField`. `FormControlField` gives a control the kit has no field for the same wiring, `FormFeedbackField` shows a form-level error (save failed), and `focusFirstInvalid` focuses the first invalid field when a submit fails. [Forms](./COMPONENTS.md#forms) explains when errors show.

### Info tip <a id="info-tip"></a>

- `info-tip`: `InfoTip`, `InlineTip`; required `label` (aria-label); `title`, `description`, `children`, `layout` `box` | `inline`, `side`, `align`, `badge`, `icon`, `className`. Popover, 20px glyph (1em inline, on the text's cap height), 44px hit. After a label the glyph sits a quarter em from the text in both layouts, so leave the gap off the parent. Hover opens only on a fine pointer.

**Use for** longer help than a tooltip, in a titled popover.

**Not for** a short label (use `Tooltip`) or a glossary / "coming soon" chip.

**Accessibility** `label` is required (`aria-label` on the icon button). Click, tap, and keyboard always toggle it.

### Input <a id="input"></a>

- `input`: `Input`

**Use for** single-line text: names, emails, search terms, numbers.

**Not for** multi-line text (use [Textarea](./COMPONENTS.md#textarea)) or picking from known options.

**Accessibility** Always pair with a visible `Label`; a placeholder is an example, not a label. Set `aria-invalid` with a field error.

### Kanban <a id="kanban"></a>

- `kanban`: `KanbanBoard<T>`, `KanbanSkeleton`, `KanbanColumn` and `KanbanDropTarget` types; `columns` (`{ id, label, color?, badge?, emptyLabel? }`), `items` (`{ id, position }`), `getColumnId`, `onMove(item, toColumnId, { beforePosition, afterPosition })` for every column change or reorder, `renderCard`; optional `onCardClick` (body becomes a button), `onComplete` / `onDelete` (Finish / Remove drop zones while dragging), `isLoading` (skeleton cards on a first load, dimmed board on a refetch), `emptyLabel`, `completeLabel`, `deleteLabel`. Layout comes from `items`, so an optimistic cache update is the only state. Keep `renderCard` and `onCardClick` stable (`useCallback`) and only the changed card re-renders. Cards drag from anywhere except the Card actions button (a click still opens the card; touch drags after a short hold); a drop lands above or below the card under the pointer, whichever half it is on, or at the end on the empty space below the cards, and a line shows the spot during the drag; a Card actions menu moves to another column (at the end), moves up/down within the column, and offers Finish/Remove when their callbacks are provided; dnd-kit edge-scrolls while dragging, and the columns scroll sideways natively. `KanbanSkeleton` takes `columnCount` (default 4) and draws column chrome with card-sized placeholders.

**Use for** items that move through stages people drag between: a sales pipeline, a task board. Your store owns the items; `onMove` gets the drop's neighbour positions to save the order.

**Not for** a sortable list with one column (use a list or `Table`) or picking a single status (use `Select`).

**Accessibility** Every move also works without dragging, from the Card actions menu. Each stop shows its own focus ring. Give the board an `aria-label`.

### Label <a id="label"></a>

- `label`: `Label`; `required` shows a visible marker (set `required` on the control too); `variant` is `default` (uppercase field label) or `plain` (sentence case, no tracking)

**Use for** naming every form control. Beside checkboxes, radios, and switches it switches to sentence case automatically. `variant="plain"` suits titles that should read as words (settings rows).

**Not for** headings or general text.

**Accessibility** Connect with `htmlFor` (or wrap the control) so clicking the label focuses the control.

### Markdown <a id="markdown"></a>

- `markdown`: `Markdown`, `MarkdownContent`; `content`, optional `className`. GFM via `react-markdown` + `remark-gfm` in this subpath only. Token styles, no typography plugin.

**Use for** rendering GitHub-flavoured Markdown the app already stores as a string.

**Not for** a WYSIWYG editor. Pair with `FormMarkdownField` for write / preview.

**Accessibility** Links and images are sanitized (http, https, mailto, hash, and root paths only). Raw HTML is not rendered. A code block or table wider than its container joins the tab order, so keyboard users can scroll it.

### Meter <a id="meter"></a>

- `meter`: `Meter`; `value`, `max`, optional `min` (default 0), `fillClassName`, `markers` as `{ position, className? }[]`, required `aria-label`, `className`.

**Use for** a current value against a scale, with optional ticks: spend vs a cap, pace vs typical.

**Not for** an unknown wait (use `Spinner`). [Progress](./COMPONENTS.md#progress) says when to use `Progress` instead.

**Accessibility** It is `role="meter"` with `aria-valuemin`, `aria-valuemax`, and `aria-valuenow`. `aria-label` is required.

### Nav link <a id="nav-link"></a>

- `nav-link`: `NavLink`, `navLinkVariants`, `isNavActive(pathname, href)` (true on the path or a page under it); required `active` boolean, `asChild` for router links. Pill chrome: inactive `text-muted-foreground` + `hover:bg-accent`, active selected wash.
- `next/nav-link`: `NavLink`; Next Link props and required `active` boolean; the `nav-link` pill with `asChild` around a Next `Link`

**Use for** app-shell navigation: Calendar, Tasks, Settings. Pass `active` from the route; the kit has no router.

**Not for** a hierarchy trail (use `Breadcrumb`). [App shell navigation](./COMPONENTS.md#app-shell-navigation) says when to use `TabsNav` instead.

**Accessibility** The current item is `aria-current="page"`; `isNavActive(pathname, href)` decides it. Put the links in a labelled `nav`.

### Page header <a id="page-header"></a>

- `page-header`: `PageHeader`; `title`, optional `description`, `actions`, `children` (under the description), `titleAs` (`h1` default), `titleClassName`. Stacks below `sm`; from `sm` up, actions stay beside the title while the heading wraps.

**Use for** the title row at the top of a page: the `h1`, a one-line hint, and page actions. Pair with `PeriodStepper` for dated pages and `SkipLink` in the app shell.

**Not for** section headings inside a page (use a heading or `CardTitle as="h2"`).

**Accessibility** One `h1` per page; the stepper's range is announced when it changes, and the skip link is the first thing a keyboard user reaches.

### Pagination <a id="pagination"></a>

- `pagination`: `Pagination`, `PaginationContent`, `PaginationItem`, `PaginationLink` (`isActive` sets `aria-current`, the selected wash, and a selected border; `disabled` drops the `href` for a page that does not exist, such as Previous on page 1), `PaginationPrevious`, `PaginationNext` (custom text becomes the link name), `PaginationEllipsis`

**Use for** moving through pages of a long list or table where the page belongs in the URL.

**Not for** short lists (show everything) or infinite feeds.

**Accessibility** The current page has `aria-current="page"`; previous and next links are labelled for screen readers.

### Period stepper <a id="period-stepper"></a>

- `period-stepper`: `PeriodStepper`; `label` (announced with `aria-live`), `stepLabel` ("month" names "Previous month"), `onPrevious`, `onNext`, optional `onToday` (no Today button without it), `labelClassName`. `PeriodStepperFrame` takes a `control(step, content)` render for another router's links.
- `next/period-stepper`: `PeriodStepper` with prefetched Next links: `previousHref`, `nextHref`, optional `todayHref`.

**Use for** previous, today, and next controls for a dated view, such as a week or a month; `next/period-stepper` when the period is in a Next URL.

### Popover <a id="popover"></a>

- `popover`: `Popover`, trigger, anchor, content, header, title, description

**Use for** small, non-blocking panels tied to a trigger: filters, quick settings, extra detail.

**Not for** tasks that need a decision (use `Dialog`) or a list of commands (use `DropdownMenu`).

**Accessibility** Opens from a button. `PopoverTitle` names the dialog; an
`aria-label` or `aria-labelledby` on `PopoverContent` is kept. Escape
closes it and returns focus to the trigger.

### Progress <a id="progress"></a>

- `progress`: `Progress`; Radix props, `value` 0–100

**Use for** a job with a known percentage: uploads, imports, multi-step processing.

**Not for** unknown durations (use `Spinner`). [Meter](./COMPONENTS.md#meter) says when to use `Meter` instead.

**Accessibility** Name it with `aria-label` or `aria-labelledby` and show the percentage as text.

### Radio group <a id="radio-group"></a>

- `radio-group`: `RadioGroup`, `RadioGroupItem`; round dots

**Use for** one choice from two to about five options that should all be visible.

**Not for** long lists (use `Select` or `Combobox`) or independent on/off choices (use `Checkbox`).

**Accessibility** Name the group (`aria-label` or a `FieldLegend`); arrow keys move the selection.

### Search picker <a id="search-picker"></a>

- `search-picker`: `SearchPicker<T>`; `items`, `getValue`, `getLabel`, optional `filter` (default casefold + accent-fold includes), `value`, `onSelect`, `label`, `placeholder`, `emptyText`, `listLabel`, `disabled`, `className`.

**Use for** picking one item from a list that stays on the page: places, directories, long filters.

**Not for** a compact popover picker (use [Combobox](./COMPONENTS.md#combobox)) or a short fixed list (use [Select](./COMPONENTS.md#select)).

**Accessibility** The input is `role="combobox"` with an always-visible listbox. The selected option is `aria-selected` and marked with a check. Arrows, Home, End, PageUp, PageDown, Enter, and Escape move and select.

### Select <a id="select"></a>

- `select`: Select, trigger, value, content, group, label, item, separator, scroll buttons; trigger `size`; trigger text is `text-base md:text-sm` like Input

**Use for** one value from a short, fixed list.

**Not for** long or searchable lists (use [Combobox](./COMPONENTS.md#combobox)) or commands (use [DropdownMenu](./COMPONENTS.md#dropdown-menu)).

**Accessibility** Label the trigger with `Label htmlFor`; typing a letter jumps to matching options.

### Separator <a id="separator"></a>

- `separator`: `Separator`

**Use for** a hairline between groups of content or toolbar sections.

**Not for** spacing alone (use gap or margin).

**Accessibility** Decorative by default; pass `decorative={false}` when it separates meaningful sections for screen readers.

### Setting row <a id="setting-row"></a>

- `setting-row`: `SettingRow`, `settingRowDescriptionId`; `title`, optional `description`, `htmlFor`, `control` (or `children` as the control; with both, extra content renders under the row). Column below `sm`, row from `sm`. Control slot is full width below `sm` (`w-full max-w-full min-w-0`). From `sm` it is `w-max min-w-max shrink-0`, so a `w-full` control keeps its natural width beside the title. Title is sentence case (`Label variant="plain"`), not the uppercase field label.

**Use for** one preference in a settings list: a sentence-case title, a short hint, and a trailing control (Switch, Select, or a short action). A `w-full` Select or Input beside the title does not need `sm:w-max` on itself.

**Not for** a labelled form field with error text (use [Field](./COMPONENTS.md#field), including `orientation="responsive"`, which follows the field-group container at `@md` and keeps uppercase labels).

**Accessibility** Point `htmlFor` at the control's own `id`. When there is a description, set the control's `aria-describedby` to `settingRowDescriptionId(htmlFor)`.

### Skeleton <a id="skeleton"></a>

- `skeleton`: `Skeleton`; fill is `bg-skeleton` (about Tailwind gray-200 in light mode, visible on cards), not muted chrome or the input-boundary token; square corners (`rounded-none`), override with `className` for dots

**Use for** placeholders shaped like the content that is loading.

**Not for** unknown layouts (use [Spinner](./COMPONENTS.md#spinner)) or empty results (use [EmptyPanel](./COMPONENTS.md#empty-panel)).

**Accessibility** Mark the loading region `aria-busy` and announce completion when it matters.

### Skip link <a id="skip-link"></a>

- `skip-link`: `SkipLink`; `href` (default `#main-content`), children (default "Skip to content"). Visually hidden until focused.

### Slider <a id="slider"></a>

- `slider`: `Slider`; `value` number, `onValueChange`, optional `onValueCommit`, `min`, `max`, `step`, `disabled`, `id`, `aria-labelledby`, `className`. Radix Slider; 44px thumb hit; square track; muted trough; primary fill.

**Use for** choosing a number on a continuous scale: probability, volume, a threshold.

**Not for** a read-only fill (use `Meter` or `Progress`).

**Accessibility** Pair with a visible `Label` and `aria-labelledby` (the thumb is not a labelable element). Arrows, Home, and End move the thumb.

### Spinner <a id="spinner"></a>

- `spinner`: `Spinner`; `role="status"` with `aria-label` (default `Loading`)

**Use for** short waits with an unknown duration, inside a button or a small region.

**Not for** page loads with a known layout (use `Skeleton`) or jobs with a percentage (use `Progress`).

**Accessibility** Announced as "Loading" by default; pass a more specific `aria-label` such as "Saving".

### Stat tile <a id="stat-tile"></a>

- `stat-tile`: `StatTile`, `statTileGrid`, `sectionLabel`; `label`, `value`, optional `sub`, `children`, `className`.

**Use for** a labelled figure in a summary strip: spent, remaining, a count. Optional children hold a `Meter`.

**Not for** a whole dashboard card (use `Card`) or a heading alone (`sectionLabel` is the shared uppercase class).

**Accessibility** The value is visible text. Name any nested meter yourself.

### Switch <a id="switch"></a>

- `switch`: `Switch`; square track and thumb

**Use for** a setting that takes effect immediately: notifications, dark mode, feature flags.

**Not for** choices submitted with a form (use `Checkbox`).

**Accessibility** Pair with a `Label htmlFor`; it is a `role="switch"` with `aria-checked`.

### Table <a id="table"></a>

- `sortable-table-head`: `SortableTableHead`, type `SortDirection`; `sorted` (default `false`), `direction` `asc` or `desc` (default `asc`), `onClick`; sets `aria-sort` and wraps the header text in a button. Column keys and comparators stay in the app.
- `table`: Table, header, body, footer, row, head, cell, caption; root scroller is `min-w-0 overflow-x-auto` with a fade cue; every body row keeps `border-b`; cells are `px-2` below `sm`
- `table-body-skeleton`: `TableBodySkeleton`; `columns`, optional `rows` (default 5)

**Use for** data people compare across rows and columns. Pair with `SortableTableHead`, `TableBodySkeleton`, and `EmptyPanel`.

**Not for** layout, or lists with one meaningful column (use a list).

**Accessibility** Wide tables scroll inside themselves and join the tab order while they overflow, so keyboard users can scroll.

### Tabs <a id="tabs"></a>

- `tabs`: `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`, `TabsNav`, `TabsNavLink`, `tabsListVariants`, `tabsTriggerVariants`; list `variant` is `default` or `line`; `TabsNavLink` is the link inside `TabsNav` (required `active`, `asChild` for a router link); `TabsNav` / `TabsList` scroll horizontally only (`overflow-y` hidden, `p-1` counted in the scroller height, edge fade, active item into view, mouse drag scrolls the row); do not wrap them in `overflow-x-auto`
- `next/tabs-nav-link`: `TabsNavLink`; Next Link props and required `active` boolean; the `tabs` link with `asChild` around a Next `Link`

**Use for** switching between panels of related content on one page.

**Not for** navigation: [App shell navigation](./COMPONENTS.md#app-shell-navigation) says when to use `TabsNav` or `NavLink`.

**Accessibility** Arrow keys move between tabs; every `TabsTrigger` needs a matching `TabsContent`. A row that overflows joins the tab order, like `Table`.

### Text link <a id="text-link"></a>

- `text-link`: `TextLink`; an underlined brand-colored link inside a sentence or form, sized by the surrounding text; `asChild` for a router link such as Next `Link`

**Use for** a link inside a sentence or under a form control.

**Not for** app navigation (use `NavLink` or `TabsNav`) or an action that changes something (use `Button`).

**Accessibility** Say where the link goes ("privacy notice", not "click here"). It keeps its underline, so it does not rely on color alone.

### Textarea <a id="textarea"></a>

- `textarea`: `Textarea`; starts at `min-h-16` (override with `className`)

**Use for** multi-line text: notes, descriptions, messages. It grows with its content.

**Not for** single values (use [Input](./COMPONENTS.md#input)).

**Accessibility** Pair with a visible `Label`; set `aria-invalid` with a field error.

### Theme provider <a id="theme-provider"></a>

- `theme-provider`: `ThemeProvider`, `useTheme`; optional `storageKey` (default `atlas-theme`), `enableShortcut` for the `d` toggle

**Use for** light, dark, and system themes at the app root.

**Not for** per-component theming; tokens already switch with the theme.

**Accessibility** Respect the system preference by default (`defaultTheme="system"`). Read [Theme](./COMPONENTS.md#theme) before turning on the `d` shortcut.

### Toast <a id="toast"></a>

- `toast`: `Toaster`, `toast`; mount one `Toaster` (`position`, `closeButton` (default on), `expand`, `visibleToasts`, `duration`), then `toast(message, options)`. The stack expands on hover and while keyboard focus is inside it; collapsed toasts behind the front one are hidden, `.success`, `.info`, `.warning`, `.error`, `.loading`, `.dismiss(id?)`. Options: `id` (replaces that toast), `description`, `duration`, `action` / `cancel` as `{ label, onClick }`. The toaster list is clamped to `calc(100vw - 2rem)` so it stays inside a narrow viewport. Kit-owned API: no toast library is exposed

**Use for** brief confirmations after an action: "Settings saved", "Order archived".

**Not for** errors the user must fix or anything they need to read later (use an [Alert](./COMPONENTS.md#alert)).

**Writing** Past tense and short.

### Toggle <a id="toggle"></a>

- `toggle`: `Toggle`, `toggleVariants`; `variant`, `size`. `selectedToggleChrome` is deprecated: `toggleVariants()` already includes it. Pressed state is the selected wash, text, and border via `data-state=on`, `aria-pressed`, and `aria-checked`

**Use for** a single pressed/unpressed control, such as Bold in a toolbar.

**Not for** settings (use `Switch`).

**Accessibility** Name icon-only toggles as [Accessibility](./DESIGN_RULES.md#accessibility) says.

### Toggle group <a id="toggle-group"></a>

- `toggle-group`: `ToggleGroup`, `ToggleGroupItem`; `variant`, `size`. Items share `toggleVariants`, so single (radio) and multiple selections match a pressed `Toggle`. In a single group the arrow keys select as they move focus, like radios; Tab and clicks do not. A multiple group only moves focus

**Use for** a small set of pressed/unpressed options shown together, such as view modes (List, Board).

**Not for** form values submitted later (use `RadioGroup` or `Checkbox`) or navigation (use `Tabs` or `TabsNav`).

**Accessibility** Name icon-only items as [Accessibility](./DESIGN_RULES.md#accessibility) says.

### Tooltip <a id="tooltip"></a>

- `tooltip`: `Tooltip`, `TooltipTrigger`, `TooltipContent`, `TooltipProvider`; small dark rounded bubble with an arrow, dark in both themes; content keeps a `max-w-xs` reading width (override with `className`)

**Use for** short labels on icon-only buttons and hints for truncated text.

**Not for** essential information or anything interactive (use visible text or a `Popover`).

**Accessibility** Opens on hover and keyboard focus. It helps sighted users but does not name the button; name icon buttons as [Accessibility](./DESIGN_RULES.md#accessibility) says.

### Utilities <a id="utilities"></a>

- `utils`: `cn`, `onInputChange`

**Use for** conditional class names: `cn` joins them with `clsx` and resolves Tailwind conflicts with `tailwind-merge`. `onInputChange(setValue)` reads the value from an input event for a controlled text field.

## Status

Components are **stable** unless listed here. Stable components change
through the deprecation policy in
[CONTRIBUTING.md](https://github.com/Kerubi-5/atlas-design-system/blob/main/CONTRIBUTING.md#deprecations).

**Beta** components may still change shape in a minor release, before and
after 1.0; they are exempt from semver, and the changelog calls out every
change: `accordion`, `avatar`, `breadcrumb`, `chart`, `code-block`,
`dropdown-menu`,
`kanban`, `nav-link`, `page-header`, `pagination`, `period-stepper`,
`radio-group`, `setting-row`, `skip-link`, `spinner`, `switch`, `text-link`.

## Styling parts <a id="styling-parts"></a>

Every component takes `className` for its root and passes other HTML props
through to it. Where a part sits inside a component, a prop names it, and
each part carries a `data-slot` for parent selectors such as
`*:data-[slot=stat-tile-value]:text-2xl`.

- `DialogContent`: `overlayClassName`, `closeButtonClassName`; slots `dialog-close-button` (the built-in X; your own `DialogClose` keeps `dialog-close`)
- `SelectTrigger`: a `className` height replaces `size`; slots `select-icon`, `select-viewport`, `select-item-indicator`
- `TooltipContent`: `arrowClassName`; slots `tooltip-arrow`
- `Combobox`: `contentClassName` (panel, default at least the trigger width, wider for a long option), `listClassName` (default `max-h-60`); button props go to trigger; slots `combobox-search`, `combobox-list`, `combobox-option`
- `SearchPicker`: `listClassName` (default `max-h-60`); div props go to the root; slots `search-picker-option`, `search-picker-empty`
- `InfoTip`: `contentClassName` (default `w-72`); button props go to the trigger
- `KanbanBoard`: `scrollerClassName`, `columnClassName` (default `flex-1 basis-40 min-w-40` and a drop-area min height; columns grow to fill the board and keep a 10rem minimum so five columns still fit a 900px board), `cardClassName` (cards and the drag overlay); div props go to the root; slots `kanban-board`, `kanban-scroller`, `kanban-column`, `kanban-column-header`, `kanban-column-empty`, `kanban-card`, `kanban-card-body`, `kanban-card-actions`, `kanban-drag-overlay`, `kanban-drop-indicator`, `kanban-action-rail`, `kanban-action-zone`, `kanban-skeleton`
- `chart` pieces: `ChartTooltip` and `ChartLegend` take div props; `ChartLegendKey` `className`; slots `chart-y-axis`, `chart-tooltip`, `chart-tooltip-row`, `chart-legend`, `chart-legend-key`
- `PageHeader`, `PeriodStepper`, `SkipLink`: `PageHeader` `titleClassName`; `PeriodStepper` `labelClassName`; slots `page-header`, `page-header-heading`, `page-header-title`, `page-header-description`, `page-header-actions`, `period-stepper`, `period-stepper-label`, `skip-link`
- `SettingRow`: `className`; slots `setting-row`, `setting-row-description`, `setting-row-control`
- `FormCheckboxGroupField`: `className` (the options box), `fieldClassName` (the fieldset); slots `form-checkbox-group-options`
- `Label`, `FieldLabel`: `requiredClassName`; slots `label-required`
- `DatePickerButton`, `DateTimePickerButton`: `contentClassName`, `calendarProps` (`disabled` / `hidden` days, `startMonth`, `endMonth`, `weekStartsOn`, date-fns `locale`, `showOutsideDays`, `fixedWeeks`, `showWeekNumber`, `captionLayout`, `today`, `className`); `minDate` / `maxDate` add to its disabled days; slots `date-picker-value`, `date-picker-footer`, `date-time-picker-time`
- `form/*` fields: `fieldClassName` (wrapper); `className` styles the control (on `FormControlField`, the wrapper); `FormSelectField` `contentClassName`; `FormMarkdownField` `previewClassName`; slots `form-field`, `form-field-header`, `form-field-description`, `form-field-error`, `form-feedback`, `form-markdown-preview`
- `Table`: `containerClassName` (the scroll box, e.g. `max-h-96 overflow-y-auto`); `className` styles the `<table>`
- `TabsList`, `TabsNav`: `scrollerClassName`; `TabsNav` `listClassName`; a list `className` height replaces `h-7`; default scroller is `h-9` (`p-1` + list `h-7`) to match `Button` `size="sm"`; `TabsNav` sizes to its links in a flex row, so add `w-full` to stretch it; slots `tabs-scroller`
- `SortableTableHead`: `buttonClassName`; slots `sortable-table-head-button`
- `AccordionTrigger`, `AccordionContent`: `headerClassName`; `AccordionContent` `className` styles the inner box; slots `accordion-header`, `accordion-content-inner`
- `Progress`: `indicatorClassName`; slots `progress-indicator`
- `Meter`: `fillClassName`; slots `meter-fill`, `meter-marker`
- `StatTile`: | `stat-tile-label`, `stat-tile-value`, `stat-tile-sub`
- `ColorLegend`: | `color-legend-title`, `-list`, `-item`, `-swatch`, `-range`, `-label`, `-caption`
- `RadioGroupItem`: | `radio-group-dot`
- `CodeBlock`: `contentClassName` (the scrolling text); div props go to the root; slots `code-block`, `code-block-content`
- `TextLink`: `className`; slots `text-link`
- `EmptyPanel`, `ErrorFallback`, `TableBodySkeleton`: `className`; slots `empty-panel`, `error-boundary`

## Forms <a id="forms"></a>

`TextFieldApi` is a structural interface, with no form library dependency:

```ts
type TextFieldApi = {
  name: string
  state: {
    value: string
    meta: {
      errors: (string | { message?: string } | undefined)[]
      isTouched?: boolean
    }
  }
  handleChange: (value: string) => void
  handleBlur: () => void
}
```

`FormTextField` accepts `field` and `label`; use `multiline` and `rows` for a
textarea, `inputType` for a specific input, and `showError={false}` to suppress
error text and invalid styling. `FormMarkdownField` uses the same `field` shape
for a Write / Preview GFM body. `FormSelectField`, `FormDatePickerField`, and
`FormDateTimePickerField` accept the same error meta shape.
`FormDatePickerField` takes a `Date` or `yyyy-MM-dd` string and calls
`onValueChange` with `Date | undefined`. `FormDateTimePickerField` takes a
`Date` or `null` and calls `onValueChange` with `Date | null`. Every
`form/*` field generates its own control id, so two forms on a page can
share a field name (login and sign-up `email`) and each label, hint, and
error still points at its own control; there is no `id` prop. To make a
field addressable by name, for example by `focusFirstInvalid` from
`form/focus-first-invalid`, which focuses the first field with errors when
a submit fails, pass `fieldName={field.name}` to every field that is not
bound to a `field` (the text and Markdown fields read `field.name`
themselves); the name is put on the control as `data-field-name`.
`FormFieldError` accepts either `message` or pre-resolved `text`, and an `id` to point the
control's `aria-describedby` at. Every `form/*` field does that for you: the
error text, after the field's `description` hint, is the control's accessible
description. The date fields label their trigger with `aria-labelledby` (the
label, then the trigger) rather than `<label for>`, so the picked date is
part of its name.

Errors wait for the person. When `meta.isTouched` is `false`, a `form/*`
field hides its error text and invalid styling until the field is touched or
its `submitted` prop is set. Pass TanStack Form's `field.state.meta` as is
and this works on its own: TanStack marks every mounted field touched when
the form is submitted, so untouched fields show their errors then without
`submitted`. `submitted` is for form libraries that do not touch fields on
submit. Meta without `isTouched` shows errors as soon as they exist.
`showError={false}` always hides them. Every `form/*` field,
`FormSelectField` and both date fields included, takes `submitted` and
`showError`.

`FormControlField` gives a control the kit does not ship (a colour picker,
say) the same label, required marker, hint, error, ids, and error timing.
Use it rather than `Field` and `FieldLabel`, whose `gap-3` spacing does not
match the form fields. `children` is a function that receives the props to
spread on the control:

```tsx
<div className="grid grid-cols-2 items-start gap-3">
  <FormTextField field={amount} label="Amount" required />
  <FormControlField label="Currency" meta={currency.state.meta}>
    {(control) => (
      <Combobox
        {...control}
        options={options}
        value={value}
        onValueChange={set}
      />
    )}
  </FormControlField>
</div>
```

Each `form/*` field stacks label, control, hint, and error with `gap-1.5`.
The hint and the error sit below the control; the error takes no space until
it shows. Use `items-start` on a row of fields, as above, to keep the
controls on one top edge when only some fields have a hint or an error; the
default `stretch` is fine for a single column.

Set `required` on a `form/*` field to mark its label with a visible `*`.
The marker is hidden from screen readers, which announce the control's own
`required` (`aria-required` on the select trigger). The date pickers are
buttons, which cannot be required, so their fields add "Required" to the
trigger's description instead. Outside the form adapters, `<Label required>`
draws the same marker; set `required` on the control yourself.

`DatePickerButton` is single-day by default. For a from/to range, set
`mode="range"`; `value` is `{ from, to }` (each side `Date` or `yyyy-MM-dd`)
and `onValueChange` receives `DateRange | undefined`. The trigger uses the same
form-control chrome as `Input` and `SelectTrigger`. Long picker values wrap
inside narrow triggers; ordinary one-line values stay 40px tall, and consumer
height classes still override that default. The range popover shows one
month below `md` and two months at `md+` unless `numberOfMonths` is set,
clamps to the viewport with collision padding and scroll, stays `w-auto` so
it does not collapse to the default popover width, and includes a Clear
action. In single mode, `clearable` adds the same Clear row (emits
`undefined`, closes the popover) and keeps the selected day on a second
click; without it, a second click on the selected day clears it. Pass
`side` to prefer a placement; Radix still flips on collision.
`minDate` and `maxDate` (each `Date` or `yyyy-MM-dd`) disable the days
outside them, on top of any `calendarProps.disabled`, and stop month paging
there unless `calendarProps` sets `startMonth` / `endMonth`. They limit the
calendar only; validate a value set some other way in your form.
The popover is a dialog named "Choose date" ("Choose dates" in range mode),
and focus moves to the selected day, or today, when it opens. Pass
`aria-labelledby` and `aria-describedby` to name and describe the trigger;
to keep the date in its name, list the label's id and then `${id}-value`,
the trigger text's id (a `<label for>` alone names the button by the label
only).
`FormDatePickerField` forwards `className` to that trigger.

`DateTimePickerButton` is the date-and-time control. `value` is a `Date` or
`null`; `onValueChange` receives `Date | null`. The trigger matches the same
form-control chrome. The popover is one month, a labelled Hour and Minute
pair (24-hour, stepped by `timeStep`, default 15), and Clear. Picking a day
keeps the popover open so the time can be set; the time selects stay
disabled until a day is chosen. The panel is `w-auto`, sized by the
calendar, and clamped to the viewport so it stays on-screen at 390px. Pass
`side` to prefer a placement. Like `DatePickerButton`, the popover is a
named dialog ("Choose date and time") that focuses the selected day or
today, and the trigger takes `aria-labelledby` and `aria-describedby`. `FormDateTimePickerField` forwards `className`
and `timeStep` to that control.

```tsx
import { DateTimePickerButton } from "atlas-react-kit/date-time-picker"

export function EventStarts({
  value,
  onValueChange,
}: {
  value: Date | null
  onValueChange: (date: Date | null) => void
}) {
  return (
    <DateTimePickerButton
      value={value}
      onValueChange={onValueChange}
      timeStep={15}
      placeholder="Pick a date and time"
    />
  )
}
```

```tsx
import { DatePickerButton, type DateRange } from "atlas-react-kit/date-picker"

export function ExportRange({
  value,
  onValueChange,
}: {
  value: DateRange | undefined
  onValueChange: (range: DateRange | undefined) => void
}) {
  return (
    <DatePickerButton
      mode="range"
      value={value}
      onValueChange={onValueChange}
      numberOfMonths={2}
      placeholder="Export range"
    />
  )
}
```

## Theme <a id="theme"></a>

```tsx
import { ThemeProvider } from "atlas-react-kit/theme-provider"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider storageKey="app-theme" enableShortcut>
      {children}
    </ThemeProvider>
  )
}
```

`ThemeProvider` is a client component and does not import Next.js. It stores the
choice under `atlas-theme` unless `storageKey` is set. The `d` dark/light toggle
is off by default; pass `enableShortcut` to turn it on, and give people a setting
to turn it off again, since a single-key shortcut can fire by accident (WCAG 2.1.4).

## App shell navigation <a id="app-shell-navigation"></a>

Pill links for top-level destinations (Calendar, Tasks, Settings). Pass
`active` from the route; the kit does not read the URL. Wrap a router link
with `asChild`, or use the optional Next adapter.

```tsx
import Link from "next/link"
import { NavLink } from "atlas-react-kit/nav-link"

export function AppNav({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="App" className="flex items-center gap-1">
      <NavLink asChild active={pathname === "/calendar"}>
        <Link href="/calendar">Calendar</Link>
      </NavLink>
      <NavLink asChild active={pathname === "/tasks"}>
        <Link href="/tasks">Tasks</Link>
      </NavLink>
    </nav>
  )
}
```

```tsx
import { NavLink } from "atlas-react-kit/next/nav-link"

export function AppNav({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="App" className="flex items-center gap-1">
      <NavLink href="/calendar" active={pathname === "/calendar"}>
        Calendar
      </NavLink>
      <NavLink href="/tasks" active={pathname === "/tasks"}>
        Tasks
      </NavLink>
    </nav>
  )
}
```

In-page view switches that still belong in the URL use `TabsNav`, not
`NavLink`; `Tabs` is for `TabsContent` panels that stay on one page.

## URL navigation in Next.js

```tsx
import { TabsNav } from "atlas-react-kit/tabs"
import { TabsNavLink } from "atlas-react-kit/next/tabs-nav-link"

export function ViewSwitcher({ view }: { view: string }) {
  return (
    <TabsNav aria-label="Items view">
      <TabsNavLink href="?view=list" active={view === "list"}>
        List
      </TabsNavLink>
      <TabsNavLink href="?view=board" active={view === "board"}>
        Board
      </TabsNavLink>
    </TabsNav>
  )
}
```

Outside Next, use `TabsNavLink` from `tabs`: a plain anchor with the same
chrome, `data-state`, and `aria-current="page"`, or `asChild` around your
router's link. `isNavActive` from `nav-link` works for the `active` check
here too.

```tsx
import { TabsNav, TabsNavLink } from "atlas-react-kit/tabs"

export function ViewSwitcher({ view }: { view: string }) {
  return (
    <TabsNav aria-label="Items view">
      {["list", "board"].map((item) => (
        <TabsNavLink key={item} href={`?view=${item}`} active={view === item}>
          {item}
        </TabsNavLink>
      ))}
    </TabsNav>
  )
}
```

Hook-driven controls and form handlers declare their client boundary; presentational
modules such as `button`, `badge`, `card`, `nav-link`, and `skeleton` can be composed from
React Server Components. Pass interactive callbacks from client components.
