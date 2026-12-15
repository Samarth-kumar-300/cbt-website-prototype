import type { Highlight } from './content';

// The key facts as the tinted stat strip on the case study pages (CaseStudyDetail metrics): a big teal figure over a small
// grey label, three across from `sm`, stacked and divided on a phone. The facts restate figures already in the release.
export function ReleaseHighlights({ items }: { items: readonly Highlight[] }) {
  return (
    <ul className="grid w-full divide-y divide-border-subtle overflow-hidden rounded-[16px] bg-brand-subtle-bg sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {items.map((m) => (
        <li key={m.label} className="flex min-w-0 flex-col gap-2 px-6 py-6 lg:py-8">
          <span className="font-heading text-[40px] font-bold leading-[48px] text-brand-teal [overflow-wrap:anywhere] lg:text-[48px] lg:leading-[56px]">{m.value}</span>
          <span className="text-[16px] leading-[24px] text-content-secondary">{m.label}</span>
        </li>
      ))}
    </ul>
  );
}
