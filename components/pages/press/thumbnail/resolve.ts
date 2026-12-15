import type { Release, Thumbnail, ThumbnailArt, ThumbnailKind, ThumbnailTheme } from '../content';
import { fitHeadline, fitSubline } from './fit';

export const KINDS = ['news', 'product', 'event', 'insight'] as const satisfies readonly ThumbnailKind[];
export const ARTS = ['plane', 'wave', 'reading', 'family', 'photo', 'plain'] as const satisfies readonly ThumbnailArt[];

/** The pill on the card, which names the type of release in words. */
export const KIND_LABEL: Record<ThumbnailKind, string> = { news: 'News', product: 'Product', event: 'Event', insight: 'Insight' };

/** The mascot pose each kind of release gets unless the editor picks another. */
export const DEFAULT_ART: Record<ThumbnailKind, ThumbnailArt> = { news: 'plane', product: 'wave', event: 'family', insight: 'reading' };

export type ResolvedThumbnail = {
  kind: ThumbnailKind;
  art: ThumbnailArt;
  theme: ThumbnailTheme;
  headline: string;
  highlight?: string;
  subline?: string;
  /** Only when `art` is 'photo'. */
  image?: string;
};

const isKind = (v: unknown): v is ThumbnailKind => (KINDS as readonly unknown[]).includes(v);
const isTheme = (v: unknown): v is ThumbnailTheme => v === 'dark' || v === 'light';
const isArt = (v: unknown): v is ThumbnailArt => (ARTS as readonly unknown[]).includes(v);

/**
 * Turns whatever the release holds into a thumbnail that is always safe to draw. A release with no thumbnail data, a
 * kind or art the template does not know, an empty headline, a highlight that is not in the headline, or a photo with no
 * usable image all fall back to something sensible instead of failing. Only site paths (/images/...) are used for photos.
 */
export function resolveThumbnail(release: Pick<Release, 'headline'> & { thumbnail?: Thumbnail }): ResolvedThumbnail {
  const t = release.thumbnail ?? {};
  const kind: ThumbnailKind = isKind(t.kind) ? t.kind : 'news';
  const headline = fitHeadline(t.headline ?? '') || fitHeadline(release.headline);
  const image = typeof t.image === 'string' && t.image.startsWith('/') ? t.image : undefined;
  let art: ThumbnailArt = isArt(t.art) ? t.art : DEFAULT_ART[kind];
  if (art === 'photo' && !image) art = 'plain';
  const wanted = t.highlight?.trim();
  return {
    kind,
    art,
    theme: isTheme(t.theme) ? t.theme : 'dark',
    headline,
    highlight: wanted && headline.includes(wanted) ? wanted : undefined,
    subline: fitSubline(t.subline),
    image: art === 'photo' ? image : undefined,
  };
}
