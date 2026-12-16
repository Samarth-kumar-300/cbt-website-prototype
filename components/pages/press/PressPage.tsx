import { PageHero } from '@/components/shared/PageHero';
import { RevealStagger } from '@/components/shared/RevealStagger';
import { Section } from '@/components/shared/Section';
import { PRESS_PAGE, releasesNewestFirst, type Release } from './content';
import { CoverageCard } from './CoverageCard';
import { COVERAGE, type CoverageItem } from './coverage';
import { listItems } from './listing';
import { MediaContactCards } from './MediaContactCards';
import { ReleaseCard } from './ReleaseCard';

// The same page shape as the blog: the shared banner, then one 1, 2 and 3 column card grid holding the releases and the coverage
// (pinned entries first), then the media contact.
export function PressPage({ releases = releasesNewestFirst(), coverage = COVERAGE }: { releases?: readonly Release[]; coverage?: readonly CoverageItem[] }) {
  const items = listItems(releases, coverage);
  return (
    <>
      <PageHero title={PRESS_PAGE.title} subtitle={PRESS_PAGE.intro} />
      {items.length > 0 ? (
        <Section className="px-5 py-12 lg:px-[84px] lg:py-[84px]">
          <div className="mx-auto max-w-[1248px]">
            <RevealStagger className="grid w-full grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 sm:gap-y-12 lg:grid-cols-3">
              {items.map((i) =>
                i.type === 'release' ? <ReleaseCard key={i.release.slug} release={i.release} /> : <CoverageCard key={i.item.slug} item={i.item} as="h2" />,
              )}
            </RevealStagger>
          </div>
        </Section>
      ) : null}
      <section aria-labelledby="enquiries-heading" className={`px-5 pb-12 lg:px-[84px] lg:pb-[84px] ${items.length > 0 ? '' : 'pt-12 lg:pt-[84px]'}`}>
        <div className="mx-auto flex max-w-[1248px] flex-col items-start gap-6 lg:gap-8">
          <div className="flex flex-col gap-3">
            <h2 id="enquiries-heading" className="font-heading text-[24px] font-semibold leading-[32px] text-brand-dark lg:text-[32px] lg:leading-[40px]">Media enquiries</h2>
            <p className="text-[16px] leading-[26px] text-text-default lg:text-[18px] lg:leading-[29px]">
              For interviews, spokespeople, and background on any release, contact our media team.
            </p>
          </div>
          <MediaContactCards />
        </div>
      </section>
    </>
  );
}
