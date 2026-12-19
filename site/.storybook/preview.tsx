import { type PropsWithChildren, Suspense, use } from "react"
import type { Preview, ReactRenderer } from "@storybook/react-vite"
import {
  Controls,
  Description,
  type DocsContainerProps,
  Heading,
  Primary,
  Stories,
  Subtitle,
  Title,
  useOf,
} from "@storybook/addon-docs/blocks"
import { withThemeByClassName } from "@storybook/addon-themes"
import { MINIMAL_VIEWPORTS } from "storybook/viewport"

const atlasViewports = {
  ...MINIMAL_VIEWPORTS,
  phone390: {
    name: "390",
    styles: { width: "390px", height: "844px" },
    type: "mobile" as const,
  },
}

import { ThemeProvider } from "../../src/theme-provider.js"
import { Toaster } from "../../src/toast.js"
import {
  DocsMarkdown,
  KitDocsContainer,
  ScrollRegion,
} from "../src/docs-blocks.js"
import { rewriteDocLinks } from "../src/lib/docs.js"
import { beta, sectionNames, usage } from "../src/lib/usage.js"
import "../src/styles.css"

type IndexEntry = { id: string; title: string; type: string }

/**
 * Docs page ids by component name (`Select` → `forms-select--docs`), from
 * the index Storybook serves beside this preview.
 */
const docsPages = fetch("./index.json")
  .then((response) => response.json())
  .then(
    ({ entries }: { entries: Record<string, IndexEntry> }) =>
      new Map(
        Object.values(entries)
          .filter(({ type }) => type === "docs")
          .map(({ title, id }) => [title.split("/").at(-1), id])
      )
  )

/**
 * Guidance links to another component's section of COMPONENTS.md open that
 * component's docs page, with its examples; the rest go to the guides.
 */
function UsageMarkdown({ markdown }: { markdown: string }) {
  const pages = use(docsPages)
  const linked = markdown.replace(
    /\]\(\.\/COMPONENTS\.md#([\w-]+)\)/g,
    (link, id: string) => {
      const page = pages.get(sectionNames.get(id))
      return page ? `](/docs/${page})` : link
    }
  )
  return <DocsMarkdown>{rewriteDocLinks(linked)}</DocsMarkdown>
}

/** "Usage" guidance for the component this docs page documents. */
function UsageBlock() {
  const { preparedMeta } = useOf("meta", ["meta"])
  // Titles are "<Group>/<Name>"; guidance is keyed by the component name.
  const name = preparedMeta.title.split("/").at(-1) ?? ""
  const guidance = usage[name]
  if (!guidance) return null
  const status = beta.has(name)
    ? "**Status: beta.** The API may still change in a minor release.\n\n"
    : ""
  return (
    <>
      <Heading>Usage</Heading>
      <Suspense fallback={null}>
        <UsageMarkdown markdown={status + guidance} />
      </Suspense>
    </>
  )
}

/** Storybook's default autodocs page with a Usage section after the description. */
function DocsPage() {
  return (
    <>
      <Title />
      <Subtitle />
      <Description />
      <UsageBlock />
      <Primary />
      <ScrollRegion label="Props">
        <Controls />
      </ScrollRegion>
      <Stories />
    </>
  )
}

const preview: Preview = {
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    controls: { expanded: true },
    viewport: { options: atlasViewports },
    options: {
      // Component pages are grouped by purpose. Storybook reads this literal
      // statically when it indexes stories, so it cannot come from a module;
      // tests/sidebar-groups.mjs reads it for the build and site tests, which
      // keep every component story in one of these groups.
      storySort: {
        order: [
          "Docs",
          ["Start here", "README", "Components", "Design rules"],
          "Foundations",
          "Actions",
          "Forms",
          "Navigation",
          "Feedback",
          "Overlays",
          "Data display",
          "Layout",
          "Examples",
        ],
      },
    },
    // CI runs axe on every story (tests/a11y.test.mjs); show failures as errors.
    a11y: { test: "error" },
    docs: {
      page: DocsPage,
      // One Toaster per docs page. The story decorator skips its own in docs
      // mode, or every story on the page would show the same toast.
      container: ({
        children,
        ...props
      }: PropsWithChildren<DocsContainerProps>) => (
        <KitDocsContainer {...props}>
          {children}
          <Toaster />
        </KitDocsContainer>
      ),
    },
  },
  decorators: [
    withThemeByClassName<ReactRenderer>({
      themes: { light: "", dark: "dark" },
      defaultTheme: "light",
    }),
    (Story, context) => (
      <ThemeProvider
        forcedTheme={context.globals.theme ?? "light"}
        enableShortcut={false}
        enableSystem={false}
        storageKey="atlas-storybook-theme"
      >
        <div className="min-h-40 bg-background p-4 text-foreground sm:p-6">
          <Story />
        </div>
        {context.viewMode === "docs" ||
        context.parameters.toaster === false ? null : (
          <Toaster />
        )}
      </ThemeProvider>
    ),
  ],
}

export default preview
