# Atlas React Kit glossary

One line per kit term, saying what it is, and a link to the guide that owns
its rules. General terms live in the
[global glossary](https://github.com/Kerubi-5/repo-upkeep/blob/main/glossary.md).

| Term                                                          | Meaning                                                                                                                                   |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="atlas-react-kit"></a>Atlas React Kit / atlas-react-kit | The shared React components and theme that Atlas apps install. [README](README.md).                                                       |
| <a id="subpath"></a>Subpath / entry                           | The import path of one module. [Component guide](COMPONENTS.md).                                                                          |
| <a id="optional-peer"></a>Optional peer                       | A package that some entries need and the app installs itself. [Install table](COMPONENTS.md#optional-peer-dependencies).                  |
| <a id="layers"></a>Layers / adapter                           | The import order inside the kit, and its top layer of library glue. [Contributing](CONTRIBUTING.md).                                      |
| <a id="kit-skill"></a>Kit skill                               | [Global meaning](https://github.com/Kerubi-5/repo-upkeep/blob/main/glossary.md#skill). Here: [SKILL.md](skills/atlas-react-kit/SKILL.md). |
| <a id="storybook"></a>Storybook / site                        | The public docs and playground. [README](README.md).                                                                                      |
| <a id="token"></a>Design token / semantic color               | A named design value used instead of a raw color or size. [Design rules](DESIGN_RULES.md).                                                |
| <a id="public-token"></a>Public token                         | A design token apps may rely on. [Design rules](DESIGN_RULES.md).                                                                         |
| <a id="selected"></a>Selected state                           | The look of a chosen tab, row or chip. [Design rules](DESIGN_RULES.md).                                                                   |
| <a id="tone"></a>Tone / soft badge                            | A chip's status color, and its tinted version. [Design rules](DESIGN_RULES.md).                                                           |
| <a id="data-slot"></a>data-slot / part prop                   | The ways to style a part inside a component. [Styling parts](COMPONENTS.md#styling-parts).                                                |
| <a id="form-control-chrome"></a>Form-control chrome           | The shared look of inputs, selects, pickers and comboboxes. [Design rules](DESIGN_RULES.md).                                              |
| <a id="form-fields"></a>Form fields / form/\*                 | Form-library fields with label, hint and error. [Forms](COMPONENTS.md#forms).                                                             |
| <a id="wcag"></a>WCAG 2.2 AA                                  | The accessibility standard the kit targets. [Design rules](DESIGN_RULES.md).                                                              |
| <a id="axe"></a>axe check / a11y check                        | The site's automated accessibility test. [Contributing](CONTRIBUTING.md).                                                                 |
| <a id="accessible-name"></a>Accessible name                   | What a screen reader announces for a control. [Design rules](DESIGN_RULES.md).                                                            |
| <a id="overlay"></a>Overlay                                   | A layer over the page, such as a menu, dialog or toast. [Design rules](DESIGN_RULES.md).                                                  |
| <a id="gate"></a>Gate / npm run gate                          | The checks the push hook and CI run. [Contributing](CONTRIBUTING.md).                                                                     |
| <a id="breaking-change"></a>Breaking change / major           | A change that can break an app, and the release type it needs. [Versions and releases](CONTRIBUTING.md#versions-and-releases).            |
| <a id="beta"></a>Beta / stable                                | A component's status label. [Component guide](COMPONENTS.md).                                                                             |
| <a id="deprecation"></a>Deprecation                           | Marking an export or prop as going away. [Contributing](CONTRIBUTING.md).                                                                 |
| <a id="size-limit"></a>Size budget                            | The most a module may grow before the size check fails. [Contributing](CONTRIBUTING.md).                                                  |
| <a id="visual-test"></a>Visual test / baseline                | Screenshots compared with saved ones. [Contributing](CONTRIBUTING.md).                                                                    |
| <a id="trusted-publishing"></a>Trusted publishing             | Publishing to npm from the release workflow without a stored password. [Versions and releases](CONTRIBUTING.md#versions-and-releases).    |
