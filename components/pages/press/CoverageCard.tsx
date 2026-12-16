import { formatReleaseDate } from './content';
import type { CoverageItem } from './coverage';
import { TYPE_PILL } from './styles';
import { ReleaseThumbnail } from './thumbnail/ReleaseThumbnail';
import { KIND_LABEL, resolveThumbnail } from './thumbnail/resolve';

function ArrowUpRight() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
      <path d="M6 18 18 6m0 0h-8m8 0v8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// A feature on another site, listed with the releases: the same card as a release, with the pill taken from its category like any card, but it opens the
// original article on the outlet's site in a new tab. The cue is an outward arrow, and the link says it opens a new tab.
export function CoverageCard({ item, as: Heading = 'h3' }: { item: CoverageItem; as?: 'h2' | 'h3' }) {
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col gap-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-teal"
    >
      <ReleaseThumbnail release={item} className="transition-transform duration-300 group-hover:-translate-y-1" />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[14px] text-content-secondary">
        <span className={TYPE_PILL}>{KIND_LABEL[resolveThumbnail(item).kind]}</span>
        <span className="flex flex-wrap items-center gap-x-2">
          <span className="font-semibold">{item.outlet}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={item.date}>{formatReleaseDate(item.date)}</time>
        </span>
      </div>
      <Heading className="font-heading text-[22px] font-semibold leading-[30px] text-brand-dark group-hover:underline">{item.headline}</Heading>
      <p className="text-[14px] font-semibold leading-[20px] text-content-secondary">{`By ${item.author}, ${item.authorRole}`}</p>
      <p className="text-[16px] leading-[24px] text-text-default">{item.summary}</p>
      <span className="mt-auto flex items-center gap-2 text-[16px] font-semibold text-content-brand">
        {`Read on ${item.outlet}`}
        <ArrowUpRight />
        <span className="sr-only"> (opens in a new tab)</span>
      </span>
    </a>
  );
}
