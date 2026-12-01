import { TextLink } from "../src/text-link.js"

/** Links inside a sentence and under a form control. */
export function TextLinkStory() {
  return (
    <div className="max-w-sm space-y-3 text-sm">
      <p>
        Creating an account means you accept the{" "}
        <TextLink href="#terms">terms of use</TextLink> and the{" "}
        <TextLink href="#privacy">privacy notice</TextLink>.
      </p>
      <p className="text-muted-foreground">
        <TextLink href="#reset">Forgot your password?</TextLink>
      </p>
    </div>
  )
}
