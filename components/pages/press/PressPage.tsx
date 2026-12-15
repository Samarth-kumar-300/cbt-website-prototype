import { Button } from '@/components/shared/Button';
import { PageHero } from '@/components/shared/PageHero';
import { RevealStagger } from '@/components/shared/RevealStagger';
import { Section } from '@/components/shared/Section';
import { PRESS_PAGE, releasesNewestFirst, type Release } from './content';
import { MediaContactCards } from './MediaContactCards';
import { ReleaseCard } from './ReleaseCard';

// The same page shape as the blog: the shared banner, then a 1, 2 and 3 column card grid, here followed by the media contact.
export function PressPage({ releases = releasesNewestFirst() }: { releases?: readonly Release[] }) {
  const latest = releases[0];
  return (
    <>
      <PageHero title={PRESS_PAGE.title} subtitle={PRESS_PAGE.intro} />
      {releases.length > 0 ? (
        <Section className="px-5 py-12 lg:px-[84px] lg:py-[84px]">
          <div className="mx-auto max-w-[1248px]">
            <RevealStagger className="grid w-full grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 sm:gap-y-12 lg:grid-cols-3">
              {releases.map((r) => (
                <ReleaseCard key={r.slug} release={r} />
              ))}
            </RevealStagger>
          </div>
        </Section>
      ) : null}
      <section aria-labelledby="enquiries-heading" className={`px-5 pb-12 lg:px-[84px] lg:pb-[84px] ${releases.length > 0 ? '' : 'pt-12 lg:pt-[84px]'}`}>
        <div className="mx-auto flex max-w-[1248px] flex-col items-start gap-6 lg:gap-8">
          <div className="flex flex-col gap-3">
            <h2 id="enquiries-heading" className="font-heading text-[24px] font-semibold leading-[32px] text-brand-dark lg:text-[32px] lg:leading-[40px]">Media enquiries</h2>
            <p className="text-[16px] leading-[26px] text-text-default lg:text-[18px] lg:leading-[29px]">
              For interviews, spokespeople, and background on any release, contact our media team.
            </p>
          </div>
          <MediaContactCards />
          {latest ? (
            <Button href={`/press/${latest.slug}#about`} variant="tertiary" arrow>
              Read our company description
            </Button>
          ) : null}
        </div>
      </section>
    </>
  );
}
