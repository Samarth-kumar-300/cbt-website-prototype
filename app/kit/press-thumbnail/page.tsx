import type { Metadata } from 'next';
import { ReleaseThumbnail } from '@/components/pages/press/thumbnail/ReleaseThumbnail';
import { LIGHT_CASES, STRESS_CASES, type StressCase } from '@/components/pages/press/thumbnail/samples';
import type { ThumbnailTheme } from '@/components/pages/press/thumbnail/tokens';

export const metadata: Metadata = { title: 'Press thumbnails', robots: { index: false, follow: false } };

/** Every press thumbnail sample at three widths: a phone card, a desktop card and a large share size. The browser test reads the data attributes. */
const WIDTHS = [335, 400, 720] as const;

type Item = StressCase & { theme: ThumbnailTheme };
const dark = (cs: readonly StressCase[]): Item[] => cs.map((c) => ({ ...c, theme: 'dark' }));
const light = (cs: readonly StressCase[]): Item[] => cs.map((c) => ({ ...c, theme: 'light' }));

// The four good samples come first, each dark and then light, so the two looks can be compared one above the other.
const GOOD = ['news', 'product', 'event', 'insight'];
const ITEMS: Item[] = [
  ...GOOD.flatMap((id) => [...dark(STRESS_CASES.filter((c) => c.id === id)), ...light(LIGHT_CASES.filter((c) => c.id === `light-${id}`))]),
  ...dark(STRESS_CASES.filter((c) => !GOOD.includes(c.id))),
  ...light(LIGHT_CASES.filter((c) => !GOOD.some((id) => c.id === `light-${id}`))),
];

export default function Page() {
  return (
    <div style={{ padding: '120px 24px 48px' }}>
      <h1 className="font-heading text-[28px] font-semibold text-brand-dark">Press thumbnails</h1>
      <p className="mt-2 max-w-[640px] text-[16px] text-text-secondary">The four release types come first, dark then light, so the two looks can be compared. Below them are the awkward cases.</p>
      <div className="mt-8 flex flex-col gap-12">
        {ITEMS.map((c) => (
          <section key={c.id} data-case={c.id}>
            <p className="mb-3 text-[14px] font-semibold text-text-secondary">{c.id}: {c.label}</p>
            <div className="flex flex-wrap items-start gap-6">
              {WIDTHS.map((w) => (
                <div key={w} data-width={w} style={{ width: w }}>
                  <ReleaseThumbnail release={c.release} theme={c.theme} />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
