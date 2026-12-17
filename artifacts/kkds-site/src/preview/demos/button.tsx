import { ArrowRight, Mail } from 'lucide-react';
import { Button, ButtonLink } from '@sverg84/kkds-react';
import { Row } from '../parts';

export function ButtonDemo() {
  return (
    <div className="space-y-6 rounded-xl border bg-card p-6 text-card-foreground">
      <Row label="Variants">
        <Button>Default</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="link">Link</Button>
        <Button variant="destructive">Destructive</Button>
      </Row>
      <Row label="Sizes">
        <Button size="sm">Small</Button>
        <Button size="default">Default</Button>
        <Button size="lg">Large</Button>
        <Button size="icon" aria-label="Mail">
          <Mail />
        </Button>
      </Row>
      <Row label="With icon">
        <Button>
          <Mail /> Email
        </Button>
        <Button variant="secondary">
          Continue <ArrowRight />
        </Button>
      </Row>
      <Row label="Links (ButtonLink)">
        <ButtonLink href="#button">Browse recipes</ButtonLink>
        <ButtonLink href="#button" variant="outline">
          New recipe <ArrowRight />
        </ButtonLink>
      </Row>
      <p className="text-sm text-muted-foreground">
        For navigation, use <code>ButtonLink</code>: it renders a real link (announced as a
        link, opened with Enter) with button styling. Pass{' '}
        <code>{'render={<NextLink href="…" />}'}</code> for client-side routing. Don&apos;t
        use <code>{'<Button render={<a />}>'}</code>: Base UI gives it{' '}
        <code>role="button"</code>, and Button warns in development.
      </p>
      <Row label="States">
        <Button disabled>Disabled</Button>
        <Button loading loadingText="Saving…">
          Save recipe
        </Button>
      </Row>
    </div>
  );
}
