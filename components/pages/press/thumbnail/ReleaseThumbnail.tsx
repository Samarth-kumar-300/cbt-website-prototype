import Image from 'next/image';
import type { CSSProperties } from 'react';
import type { Release } from '../content';
import { MASCOTS, PHOTO_WIDTH, PLAIN_MARK } from './art';
import { HEADLINE_TIERS, headlineTier, splitHighlight } from './fit';
import { resolveThumbnail } from './resolve';
import { GEOMETRY as G, THEMES, type ThumbnailTheme } from './tokens';

const cq = (n: number) => `${n}cqw`;
const abs: CSSProperties = { position: 'absolute' };
// Cuts text at a fixed number of lines with an ellipsis. Long unbroken words break instead of running out of the zone.
const clamp = (lines: number): CSSProperties => ({ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: lines, overflow: 'hidden', overflowWrap: 'anywhere' });

// The headline is Nunito 700, not 800: at 800 this font leaves an uneven gap after a capital W ("W hat").
/**
 * The press release thumbnail template: a 16:9 poster drawn in CSS. Fixed places for the logo (top left), the text (left) and the
 * art on the right; only the art changes. Every size is in cqw (1% of the poster's own width), so it scales
 * as one piece, and the text is fitted (see fit.ts) so nothing can leave its zone. It is decoration: the card title says the same
 * words, so it is hidden from screen readers.
 */
export function ReleaseThumbnail({ release, theme, className = '' }: { release: Pick<Release, 'headline' | 'thumbnail'>; theme?: ThumbnailTheme; className?: string }) {
  const t = resolveThumbnail(release);
  // The release chooses its look; a theme passed in (the kit page does this to compare) wins.
  const look = theme ?? t.theme;
  const T = THEMES[look];
  const tier = headlineTier(t.headline.length);
  const { size, lines } = HEADLINE_TIERS[tier];
  const parts = splitHighlight(t.headline, t.highlight);
  const mascot = MASCOTS[t.art];
  const zone = t.art === 'plain' ? G.zoneWidthPlain : G.zoneWidth;

  return (
    <div
      aria-hidden="true"
      data-testid="press-thumbnail"
      data-kind={t.kind}
      data-art={t.art}
      data-tier={tier}
      data-theme={look}
      className={`relative aspect-[16/9] w-full overflow-hidden rounded-[12px] sm:rounded-[16px] ${className}`}
      style={{ containerType: 'inline-size', background: T.background, boxShadow: T.edge }}
    >
      {/* Art: a mascot pose, a photo faded into the surface, or the quiet brand mark. */}
      {mascot ? (
        <Image
          data-part="art"
          src={mascot.src}
          alt=""
          width={mascot.w}
          height={mascot.h}
          sizes={mascot.sizes}
          draggable={false}
          style={{ ...abs, right: cq(mascot.right), bottom: cq(mascot.bottom), width: cq(mascot.width), height: 'auto' }}
        />
      ) : t.art === 'photo' && t.image ? (
        <div
          data-part="art-frame"
          style={{ ...abs, top: 0, right: 0, bottom: 0, width: cq(PHOTO_WIDTH), WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 40%)', maskImage: 'linear-gradient(90deg, transparent 0%, #000 40%)' }}
        >
          <Image data-part="art" src={t.image} alt="" fill sizes="200px" draggable={false} style={{ objectFit: 'cover' }} />
        </div>
      ) : (
        <>
          <span style={{ ...abs, right: cq(-9), bottom: cq(-16), width: cq(52), height: cq(52), borderRadius: '9999px', border: `${cq(0.35)} solid ${T.ring}` }} />
          <span style={{ ...abs, right: cq(-2), bottom: cq(-9), width: cq(36), height: cq(36), borderRadius: '9999px', border: `${cq(0.35)} solid ${T.ringInner}` }} />
          <Image
            data-part="art"
            src={PLAIN_MARK.src}
            alt=""
            width={PLAIN_MARK.w}
            height={PLAIN_MARK.h}
            draggable={false}
            style={{ ...abs, right: cq(PLAIN_MARK.right), bottom: cq(PLAIN_MARK.bottom), width: cq(PLAIN_MARK.width), height: 'auto', opacity: T.mark.opacity, filter: T.mark.filter }}
          />
        </>
      )}

      {/* Logo, top left. */}
      <Image data-part="logo" src={T.logo} alt="" width={1920} height={290} priority={false} draggable={false} style={{ ...abs, left: cq(G.padX), top: cq(G.logoTop), width: cq(G.logoWidth), height: 'auto' }} />

      {/* Text zone: left, centred between the logo and the bottom edge. */}
      <div data-part="text" style={{ ...abs, left: cq(G.padX), top: cq(G.textTop), bottom: cq(G.textBottom), width: cq(zone), display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <p data-part="headline" data-lines={lines} className="m-0 font-heading" style={{ ...clamp(lines), fontSize: cq(size), fontWeight: 700, lineHeight: 1.1, textWrap: 'balance', color: T.headline }}>
          {parts ? (
            <>
              {parts[0]}
              <span data-part="highlight" style={{ color: T.accent }}>{parts[1]}</span>
              {parts[2]}
            </>
          ) : (
            t.headline
          )}
        </p>
        {t.subline ? (
          <p data-part="subline" className="m-0 font-sans" style={{ ...clamp(2), marginTop: cq(G.sublineGap), fontSize: cq(G.sublineSize), lineHeight: 1.35, color: T.subline, textWrap: 'pretty' }}>
            {t.subline}
          </p>
        ) : null}
      </div>

    </div>
  );
}
