import Link from 'next/link';
import { formatReleaseDate, type Release } from './content';
import { ReleaseThumbnail } from './thumbnail/ReleaseThumbnail';
import { KIND_LABEL, resolveThumbnail } from './thumbnail/resolve';

// The same card as the blog and case study lists: the thumbnail on top, the text under it, one link around the lot.
// The meta line (a type pill, then the date) follows the blog cards; the title and the Read more line follow CaseStudyCard.
export function ReleaseCard({ release, as: Heading = 'h2' }: { release: Release; as?: 'h2' | 'h3' }) {
  const kind = resolveThumbnail(release).kind;
  return (
    <Link href={`/press/${release.slug}`} className="group flex h-full flex-col gap-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-teal">
      <ReleaseThumbnail release={release} className="transition-transform duration-300 group-hover:-translate-y-1" />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[14px] text-content-secondary">
        <span className="inline-block w-fit rounded-full bg-brand-subtle-bg px-[10px] py-[5px] font-medium text-brand-dark">{KIND_LABEL[kind]}</span>
        <span className="flex flex-wrap items-center gap-x-2">
          <time dateTime={release.date} className="font-semibold">{formatReleaseDate(release.date)}</time>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{release.id}</span>
        </span>
      </div>
      <Heading className="font-heading text-[22px] font-semibold leading-[30px] text-brand-dark group-hover:underline">{release.headline}</Heading>
      <p className="text-[16px] leading-[24px] text-text-default">{release.subheadline}</p>
      <span className="mt-auto flex items-center gap-2 text-[16px] font-semibold text-content-brand">
        Read more
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="transition-transform group-hover:translate-x-1">
          <path d="M5 12h14m0 0-6-6m6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </Link>
  );
}
