# Atlas React Kit glossary

Terms that belong to this kit. Words that mean the same in every repository
(API, CI, deploy, schema and others) live in the
[global glossary](https://github.com/Kerubi-5/doc-checks/blob/main/glossary.md)
and are not repeated here. Look a term up with
`python3 -I ~/Code/doc-checks/check-links.py --define <term>`.

## The kit <a id="the-kit"></a>

| Term                                                          | Meaning                                                                                                                                                                                                                                |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="atlas-react-kit"></a>Atlas React Kit / atlas-react-kit | The shared React components and Tailwind theme every Atlas app installs from npm, so apps look and behave the same. Here: [README](README.md).                                                                                         |
| <a id="subpath"></a>Subpath / entry                           | The import path of one module, such as `atlas-react-kit/button`. There is no single import of everything. Here: [component guide](COMPONENTS.md).                                                                                      |
| <a id="optional-peer"></a>Optional peer                       | A package a feature entry needs that the app installs itself, such as `next-themes` for `ThemeProvider`. Here: [install table](COMPONENTS.md#optional-peer-dependencies).                                                              |
| <a id="layers"></a>Layers / adapter                           | Import order inside the kit: helpers, then components, then adapters (`src/form/`, `src/next/`). Imports point down or sideways, never up. Here: [Contributing](CONTRIBUTING.md).                                                      |
| <a id="kit-skill"></a>Kit skill                               | [Global meaning](https://github.com/Kerubi-5/doc-checks/blob/main/glossary.md#skill). Here: the skill shipped in the package that tells an AI assistant to use kit components and tokens. [SKILL.md](skills/atlas-react-kit/SKILL.md). |
| <a id="storybook"></a>Storybook / site                        | The public docs and playground at design.querobines.com: one story per component, in light and dark. Here: [README](README.md).                                                                                                        |

## Design <a id="design"></a>

| Term                                                | Meaning                                                                                                                                                                         |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="token"></a>Design token / semantic color     | A named design value, such as `bg-primary` or `--radius`, used instead of a raw color or size, so light and dark themes switch together. Here: [design rules](DESIGN_RULES.md). |
| <a id="public-token"></a>Public token               | A token apps may rely on. Renaming or removing one is a breaking change. Here: [design rules](DESIGN_RULES.md).                                                                 |
| <a id="selected"></a>Selected state                 | The look of a chosen tab, row or chip: the selected wash plus a selected border or bar, because the wash alone is too faint. Here: [design rules](DESIGN_RULES.md).             |
| <a id="tone"></a>Tone / soft badge                  | The status color of a chip (success, warning, destructive and others); a soft badge is its tinted version. Here: [design rules](DESIGN_RULES.md).                               |
| <a id="data-slot"></a>data-slot / part prop         | Ways to style a part inside a component: a `data-slot` attribute for parent selectors, or a `*ClassName` prop. Here: [Styling parts](COMPONENTS.md#styling-parts).              |
| <a id="form-control-chrome"></a>Form-control chrome | The height, padding, border and shadow that inputs, selects, date pickers and comboboxes share. Here: [design rules](DESIGN_RULES.md).                                          |
| <a id="form-fields"></a>Form fields / form/*        | Fields that stack label, control, hint and error, wired to a form library. Here: [Forms](COMPONENTS.md#forms).                                                                  |
| <a id="square-corners"></a>Square corners           | The kit's shape rule: primitives have no rounding; only circles (dots, avatars) and the tooltip are rounded. Here: [design rules](DESIGN_RULES.md).                             |

## Accessibility <a id="accessibility"></a>

| Term                                        | Meaning                                                                                                                                                         |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="wcag"></a>WCAG 2.2 AA                | The accessibility standard the kit targets, such as 4.5:1 contrast for text and 3:1 for control edges. Here: [design rules](DESIGN_RULES.md).                   |
| <a id="axe"></a>axe check / a11y check      | The site test that scans every story and open overlay for accessibility problems in both themes; run locally, not in CI. Here: [Contributing](CONTRIBUTING.md). |
| <a id="accessible-name"></a>Accessible name | What a screen reader announces for a control: its label, or `aria-label` on an icon-only button. Here: [design rules](DESIGN_RULES.md).                         |
| <a id="overlay"></a>Overlay                 | A layer over the page: menu, listbox, dialog, popover, tooltip or toast. Here: [design rules](DESIGN_RULES.md).                                                 |

## Releases and checks <a id="releases-and-checks"></a>

| Term                                                | Meaning                                                                                                                                                                                   |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="gate"></a>Gate / npm run gate                | The checks the push hook and CI run: lint, unused code, security, secrets and size. Here: [Contributing](CONTRIBUTING.md).                                                                |
| <a id="breaking-change"></a>Breaking change / major | A change that can break an app, such as removing an export or changing a default; it ships only in a major version. Here: [Versions and releases](CONTRIBUTING.md#versions-and-releases). |
| <a id="beta"></a>Beta / stable                      | A beta component may change shape in a minor release; a stable one changes only through deprecation. Here: [component guide](COMPONENTS.md).                                              |
| <a id="deprecation"></a>Deprecation                 | Marking an export or prop as going away, with its replacement, kept working for at least one minor release. Here: [Contributing](CONTRIBUTING.md).                                        |
| <a id="size-limit"></a>Size budget                  | The most compressed bytes a module may grow to before the size check fails. Here: [Contributing](CONTRIBUTING.md).                                                                        |
| <a id="visual-test"></a>Visual test / baseline      | Screenshots of every component compared with the saved ones (the baselines) to catch unintended visual changes. Here: [Contributing](CONTRIBUTING.md).                                    |
| <a id="trusted-publishing"></a>Trusted publishing   | Publishing to npm from the release workflow without a stored npm password (OIDC). Here: [Versions and releases](CONTRIBUTING.md#versions-and-releases).                                   |
