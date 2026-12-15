// Colours and geometry of the press thumbnail. Every length is in cqw, 1% of the thumbnail's own width, so the poster is the same
// at 335 px on a phone as at 1200 px. The surface uses the same dark teal stops as the blog thumbnails (SURFACE_STOPS), with the
// purple kept to a small glow behind the art so the corner stays a clean teal instead of turning grey-blue.
import { SURFACE_STOPS } from '@/components/pages/blog/thumbnail/tokens';
import type { ThumbnailTheme } from '../content';

const [DEEPEST, DEEP, TEAL] = SURFACE_STOPS;
/** The dark base: deepest teal at the top left, brand teal at the bottom right. */
export const SURFACE = `linear-gradient(135deg, ${DEEPEST} 0%, ${DEEP} 42%, ${TEAL} 100%)`;
/** A soft lilac glow behind the art (lower right), from the brand purple. Percent units only: the poster cannot use its own cqw. */
export const ART_GLOW = 'radial-gradient(42% 62% at 84% 80%, rgba(181,90,186,0.30), rgba(181,90,186,0) 72%)';

/** The highlighted phrase in the headline: a light tint of the brand purple, readable on the dark surface. */
export const ACCENT = '#f0c8f3';
/** The sub-line. */
export const SUBLINE_COLOR = '#d3eeef';
/** A cool glow at the top right, from the site's hero gradient hues. */
export const GLOW = 'radial-gradient(60% 70% at 88% 10%, rgba(93,198,243,0.16), rgba(93,198,243,0) 70%)';

export type { ThumbnailTheme };

/**
 * The two looks of the poster. Dark is the default. Light is one flat solid colour (the soft lilac tint the blog covers use), with
 * the dark teal headline and the brand purple as the accent: no gradient and no glow. Only colours differ; the layout is identical.
 */
export const THEMES = {
  dark: {
    background: `${ART_GLOW}, ${GLOW}, ${SURFACE}`,
    logo: '/brand/logo-white.svg',
    headline: '#ffffff',
    accent: ACCENT,
    subline: SUBLINE_COLOR,
    ring: 'rgba(255,255,255,0.1)',
    ringInner: 'rgba(255,255,255,0.14)',
    mark: { opacity: 0.1, filter: 'brightness(0) invert(1)' },
    edge: 'none',
  },
  light: {
    background: '#f4e4f5',
    logo: '/brand/logo.svg',
    headline: '#10494c',
    accent: '#a14da5',
    subline: '#374151',
    ring: 'rgba(161,77,165,0.14)',
    ringInner: 'rgba(161,77,165,0.2)',
    mark: { opacity: 0.2, filter: 'none' },
    edge: 'inset 0 0 0 1px rgba(161,77,165,0.14)',
  },
} as const;

export const GEOMETRY = {
  padX: 6.4,
  logoTop: 5.2,
  logoWidth: 30,
  /** The text zone runs from `textTop` down to `textBottom` from the bottom edge. */
  textTop: 15,
  textBottom: 5.5,
  /** Width of the text zone beside art, and beside the quiet brand mark. */
  zoneWidth: 43,
  zoneWidthPlain: 54,
  /** Mascots and photos never start left of this, so they cannot reach the text zone (which ends at padX + zoneWidth). */
  artMinLeft: 50.5,
  sublineSize: 3.8,
  sublineGap: 2.2,
} as const;
