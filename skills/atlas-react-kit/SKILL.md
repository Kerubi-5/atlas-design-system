---
name: atlas-react-kit
description: Build and change React UI with the atlas-react-kit design system (Atlas) instead of hand-rolled markup or another UI library. Use this whenever the project depends on atlas-react-kit (check package.json) and the task touches UI, such as pages, forms, inputs, pickers, selects, dialogs, tables, cards, tabs, badges, toasts, empty or loading states, theming, or dark mode, even if the user never says "Atlas" or "design system". Also use it when the user mentions Atlas components, design tokens, or making UI match the kit.
---

# Atlas React Kit

atlas-react-kit is a shared React 19 + Tailwind 4 component library with a fixed
look: square corners, semantic color tokens, uppercase tracked headings, and a
purple "selected" wash for active states. Apps compose its components; they do
not restyle or fork them. Following that keeps every app consistent and makes
kit upgrades a version bump instead of a merge.

## 1. Read the docs for the installed version

The package ships its own guides, versioned with the code. Read both before
writing UI, because props and rules change between releases and your memory of
a previous version may be wrong:

```sh
KIT=$(dirname "$(node -p "require.resolve('atlas-react-kit/package.json')")")
cat "$KIT/DESIGN_RULES.md" "$KIT/COMPONENTS.md"
```

`COMPONENTS.md` has one section per component: its import subpath, main
exports and options, when to use it, when not to, and accessibility notes.
When a prop is not listed there, check the type declarations in
`$KIT/dist/<subpath>.d.ts` rather than guessing.

## 2. Check the project setup once

Components render unstyled unless the app's global stylesheet imports the
theme, which also tells Tailwind to scan the kit's compiled files. Compare the
app with the setup in the package's README (the stylesheet lines and dark
mode):

```sh
cat "$KIT/README.md"
```

Toasts need one `<Toaster />` from `atlas-react-kit/toast`; show them with
`toast()` from the same module, using only the options it declares. Never
import a toast library such as `sonner` directly: the kit owns the toast API,
and a second copy never reaches its toaster. Some entry points need optional
peers; install the extras from the "Optional peer dependencies" table in
`COMPONENTS.md` when you import them. Fix missing setup rather than working
around unstyled components.

## 3. Pick the kit component for the job

Import each component from its subpath, e.g.
`import { Button } from "atlas-react-kit/button"`. There is no root barrel, and
`dist/` or `internal/` paths are not public API.

Pick by the **Use for** and **Not for** lines of each section in
`COMPONENTS.md`.

If nothing fits, build the piece in the app from kit primitives and semantic
tokens. Do not copy kit source into the app; a missing shared component belongs
in the atlas-design-system repository.

Existing app code may predate the kit (raw colors, rounded boxes, hand-styled
buttons). Don't copy that style into new UI. Move what the task touches onto kit
components and tokens, and mention the rest to the user instead of rewriting
files the task doesn't need.

## 4. Follow the design rules

Use semantic tokens and the shipped component APIs. Avoid raw palette color
classes and rounded corners on square primitives; do not restyle kit controls.
For accessibility, copy, selection, status, and layout details, follow the
matching sections in `DESIGN_RULES.md`; it is the source of truth.

## 5. Check before you finish

Run these over the files you changed and fix what they find (an app's own
brand colors, kept outside kit components, are the only expected hits):

```sh
# Raw palette colors instead of tokens
grep -nE '\b(bg|text|border|ring|fill|stroke)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{2,3}\b' <files>
# Rounded corners on primitives
grep -nE '\brounded-(sm|md|lg|xl|2xl|3xl)\b' <files>
# Non-public imports
grep -nE "from ['\"]atlas-react-kit(/dist|/internal|['\"])" <files>
```

Then typecheck: wrong prop names usually mean the component was guessed rather
than read from `COMPONENTS.md` or the `.d.ts`.
