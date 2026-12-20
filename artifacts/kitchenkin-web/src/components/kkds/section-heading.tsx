import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

export type HeadingLevel = 2 | 3 | 4 | 5 | 6;

/**
 * Internal: a section with a real heading, labelled by it. Used by recipe
 * detail composites so every list on a detail page is reachable by heading
 * navigation and announced with its name.
 */
export function TitledSection({
  title,
  titleId,
  headingLevel,
  slot,
  className,
  children,
}: {
  title?: ReactNode;
  titleId: string;
  headingLevel: HeadingLevel;
  slot: string;
  className?: string;
  children: ReactNode;
}) {
  if (!title) {
    return (
      <div data-slot={slot} className={className}>
        {children}
      </div>
    );
  }

  const Heading = `h${headingLevel}` as const;
  return (
    <section
      data-slot={slot}
      aria-labelledby={titleId}
      className={cn('space-y-3', className)}
    >
      <Heading id={titleId} className="text-base font-semibold text-foreground">
        {title}
      </Heading>
      {children}
    </section>
  );
}
