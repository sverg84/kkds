import type { ReactNode } from 'react';
import { User } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { cn } from '../../lib/utils';

export type RecipeAuthorSize = 'default' | 'sm';

export interface RecipeAuthorLinkRenderProps {
  href: string;
  className: string;
  children: ReactNode;
  'data-slot': 'recipe-author-link';
}

export interface RecipeAuthorProps {
  /**
   * Display name of the author. Used for the initials fallback. `null` or empty
   * (users who never set a name) renders `fallbackName` with a generic avatar.
   */
  name: string | null | undefined;
  /** Shown when `name` is missing. Default: "Unknown cook". */
  fallbackName?: string;
  /** URL of the author's profile image. Falls back to initials when omitted. */
  avatarUrl?: string | null;
  /** Secondary line below the name — email, username, or role. */
  subtitle?: string | null;
  /** Visual size. `sm` is used inline (e.g. inside a card); `default` is used on profile headers. */
  size?: RecipeAuthorSize;
  /** Profile URL. Makes the whole row a single link named by the author's name. */
  href?: string;
  /** Framework link override (e.g. Next.js `Link`), same pattern as RecipeCard. */
  renderLink?: (props: RecipeAuthorLinkRenderProps) => ReactNode;
  className?: string;
}

/**
 * Up to two initials from a display name: "Ada Lovelace" → "AL",
 * "cher" → "C". Returns `""` for a missing or blank name.
 */
export function getInitials(name: string | null | undefined): string {
  return (name ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * RecipeAuthor
 *
 * A compact identity row combining a circular avatar with the author's display
 * name and an optional subtitle. Used on recipe detail pages for attribution and
 * on profile pages for the user's own header — two surfaces, same visual pattern.
 *
 * **When to use:** Any place where a person's identity is attributed to a recipe
 * or content item.
 *
 * **When not to use:** Navigation controls or menus where user identity is a
 * secondary concern. Use the application's `UserMenu` for those.
 *
 * **Sizes:**
 * - `default` — 40px avatar, `text-base` name. Used on profile headers.
 * - `sm` — 32px avatar, `text-sm` name. Used inline on recipe cards or lists.
 *
 * **Accessibility:** Avatar images use `alt=""` because the author `name` is
 * rendered as adjacent visible text (avoids duplicate announcements). With
 * `href`, the row is one link whose name is the author's name (plus subtitle).
 *
 * **RSC compatible:** Yes. The `Avatar` primitive owns its own `"use client"`
 * boundary.
 */
export function RecipeAuthor({
  name,
  fallbackName = 'Unknown cook',
  avatarUrl,
  subtitle,
  size = 'default',
  href,
  renderLink,
  className,
}: RecipeAuthorProps) {
  const isSm = size === 'sm';
  const displayName = name?.trim() || fallbackName;
  const initials = getInitials(name);

  const content = (
    <>
      {/* Decorative: the name is visible text, so initials would be read twice. */}
      <Avatar aria-hidden="true" className={cn(isSm ? 'size-8' : 'size-10')}>
        {avatarUrl && <AvatarImage src={avatarUrl} alt="" />}
        <AvatarFallback className={cn(isSm ? 'text-xs' : 'text-sm')}>
          {initials || <User aria-hidden="true" className="size-1/2" />}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0">
        <p
          className={cn(
            'font-medium leading-tight truncate',
            isSm ? 'text-sm' : 'text-base',
          )}
        >
          {displayName}
        </p>
        {subtitle && (
          <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
        )}
      </div>
    </>
  );

  const rowClassName = cn('flex items-center gap-3', className);

  if (!href) {
    return <div className={rowClassName}>{content}</div>;
  }

  const linkClassName = cn(
    rowClassName,
    'w-fit rounded-md outline-none hover:[&_p:first-child]:underline focus-visible:ring-3 focus-visible:ring-ring/50',
  );

  return renderLink ? (
    renderLink({
      href,
      className: linkClassName,
      children: content,
      'data-slot': 'recipe-author-link',
    })
  ) : (
    <a data-slot="recipe-author-link" href={href} className={linkClassName}>
      {content}
    </a>
  );
}
