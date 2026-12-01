import Image from 'next/image';
import { PlayBadge } from '@/components/shared/VideoTestimonialCard';
import type { QuoteStory, VideoStory } from '@/lib/testimonial-stories';

/** The 16:9 picture area of a card. Its height comes from its width alone, never from the card around it. */
const ZONE = 'relative block aspect-video w-full overflow-hidden';

/** The four colours of the written quotes (see lib/testimonials.ts). An audio panel takes one by its position in the grid. */
const TONES = ['#a85923', '#4ca154', '#2d679c', '#a95fb5'] as const;

export function toneAt(position: number): string {
  return TONES[position % TONES.length];
}

/** Fixed heights, in percent, for the decorative bars. They are a pattern, not the clip's waveform. */
const BARS = [34, 58, 42, 74, 50, 88, 46, 66, 38, 80, 54, 70, 40, 62, 36];

/**
 * A video card whose picture is a panel, not a frame: three muted tones (green, yellow, a deeper green for the
 * quote mark), the partner's logo at the centre and the shared play badge on top of it, also at the exact centre.
 */
function PanelMedia({ panel }: { panel: NonNullable<VideoStory['panel']> }) {
  return (
    <span className={`${ZONE} bg-[#4ca154]/[0.14]`}>
      <span aria-hidden="true" className="absolute -bottom-16 -right-10 block size-48 rounded-full bg-[#d9a93a]/[0.22]" />
      <span aria-hidden="true" className="absolute left-3 top-1 block font-heading text-[72px] font-extrabold leading-[1] text-[#4ca154] opacity-30">
        “
      </span>
      <Image src={panel.logo} alt={panel.logoAlt} width={140} height={135} className="pointer-events-none absolute left-1/2 top-1/2 h-[46%] w-auto -translate-x-1/2 -translate-y-1/2" />
      <PlayBadge />
    </span>
  );
}

export function VideoMedia({ story, featured }: { story: VideoStory; featured: boolean }) {
  if (story.panel) return <PanelMedia panel={story.panel} />;
  return (
    <span className={ZONE}>
      <Image
        src={story.poster}
        alt={story.alt}
        width={1280}
        height={720}
        sizes={featured ? '(min-width: 1024px) 690px, 100vw' : '(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw'}
        className="size-full object-cover"
      />
      <PlayBadge />
    </span>
  );
}

/** The quote is the picture: its own text on a panel in its own colour, cut at 5 lines. The full text is in the viewer. */
export function WrittenMedia({ story, featured }: { story: QuoteStory; featured: boolean }) {
  const { color, text } = story.quote;
  const size = featured
    ? 'text-[16px] leading-[24px] lg:text-[20px] lg:leading-[30px]'
    : 'text-[14px] leading-[21px] @[300px]:text-[16px] @[300px]:leading-[24px]';
  return (
    <span className={`${ZONE} flex items-center ${featured ? 'p-5 lg:p-10' : 'p-4 @[300px]:px-5'}`} style={{ backgroundColor: `${color}1a` }}>
      <span aria-hidden="true" className="absolute left-3 top-1 block font-heading text-[72px] font-extrabold leading-[1] opacity-30" style={{ color }}>
        “
      </span>
      <span className={`relative line-clamp-5 text-text-default ${size}`}>{text}</span>
    </span>
  );
}

/**
 * The picture of an audio card: a tinted panel with a row of soft bars in a darker tint of the same colour,
 * and the play badge at the centre. The bars are static and hidden from assistive technology, so nothing
 * on the panel moves and nothing describes the clip.
 */
export function AudioMedia({ tone }: { tone: string }) {
  return (
    <span className={`${ZONE} flex items-center`} style={{ backgroundColor: `${tone}1a` }}>
      <span aria-hidden="true" className="absolute inset-x-6 top-1/2 flex h-[55%] -translate-y-1/2 items-center justify-between">
        {BARS.map((height, i) => (
          <span key={i} className="block w-[6px] rounded-full" style={{ height: `${height}%`, backgroundColor: `${tone}4d` }} />
        ))}
      </span>
      <PlayBadge />
    </span>
  );
}
