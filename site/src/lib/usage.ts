import components from "../../../COMPONENTS.md?raw"

/**
 * Beta components, read from the **Beta** paragraph under COMPONENTS.md
 * "Status" and keyed like `usage` (`dropdown-menu` → `Dropdown menu`).
 */
const betaParagraph =
  /\*\*Beta\*\*[\s\S]*?:([\s\S]*?)\n\n/.exec(components)?.[1] ?? ""
export const beta = new Set(
  [...betaParagraph.matchAll(/`([a-z-]+)`/g)].map(([, subpath = ""]) => {
    const name = subpath.replaceAll("-", " ")
    return name.charAt(0).toUpperCase() + name.slice(1)
  })
)
if (beta.size === 0) {
  throw new Error('COMPONENTS.md "Status" has no **Beta** list to read')
}

/**
 * Each component's section of COMPONENTS.md (its `### Name` heading under
 * "Components"), shown on its docs page and keyed by the component name in
 * the story title (`Forms/Input` → `Input`). The build test fails when a
 * component story has no section.
 */
const sections = [
  ...components.matchAll(
    /^### (.+?) <a id="([\w-]+)"><\/a>\n([\s\S]*?)(?=^##)/gm
  ),
]
if (sections.length === 0) {
  throw new Error('COMPONENTS.md "Components" has no ### sections to read')
}
export const usage: Record<string, string> = Object.fromEntries(
  sections.map(([, name = "", , section = ""]) => [name, section.trim()])
)
/** Component names by section anchor (`search-picker` → `Search picker`). */
export const sectionNames = new Map(
  sections.map(([, name = "", id = ""]) => [id, name])
)
