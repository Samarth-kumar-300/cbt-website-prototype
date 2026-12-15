import Image from 'next/image';
import Link from 'next/link';
import { SITE, blogContent } from '@/components/pages/blog/content';
import { CtaPanel } from '@/components/shared/CtaPanel';
import { JsonLd } from '@/components/shared/JsonLd';
import { RevealStagger } from '@/components/shared/RevealStagger';
import { Section } from '@/components/shared/Section';
import { AboutPanel } from './AboutPanel';
import { CheckList } from './CheckList';
import { formatDateline, formatReleaseDate, releasesNewestFirst, type Release } from './content';
import { MediaContactCards } from './MediaContactCards';
import { NextStepLinks } from './NextStepLinks';
import { PullQuote } from './PullQuote';
import { ReleaseCard } from './ReleaseCard';
import { ReleaseHighlights } from './ReleaseHighlights';
import { ScheduleRail } from './ScheduleRail';
import { BODY, H2, H3, LEAD } from './styles';

// Laid out like a blog post (PostPage): the gradient banner, then the article, a "more" row of cards and the closing panel.
// The article keeps the order of the press release structure: lead, Body section 1 (with its key facts), quote, Body section 2,
// About, media contact. Each part is shown in the form the site already uses for that kind of content; no part is added or moved.
// The notice tag uses the purple of the blog's audience tags.
const NOTICE_TAG = { borderColor: '#ddbce0', color: '#9a3fa0' } as const;
const BAND = 'linear-gradient(90deg, #eef8f9 0%, #f7f2f9 100%)';
const MORE_COUNT = 3;
const COLUMN = 'mx-auto flex w-full max-w-[720px] flex-col items-start gap-5 lg:gap-6';

export function PressDetailPage({ release, more }: { release: Release; more?: readonly Release[] }) {
  // Like the blog's "Keep reading": the three newest other releases, so the row stays short however big the archive grows.
  const others = (more ?? releasesNewestFirst().filter((r) => r.slug !== release.slug)).slice(0, MORE_COUNT);
  const c = blogContent.cta;
  const ctx = release.context;
  return (
    <>
      <section
        className="px-5 pb-9 pt-[116px] [overflow-wrap:anywhere] lg:px-24 lg:pb-16 lg:pt-[150px]"
        style={{ background: 'linear-gradient(90deg, #e4f2ef 0%, #f1f7f4 60%, #faf6f0 100%)' }}
      >
        <div className="mx-auto flex max-w-[1248px] items-center justify-between gap-10">
          <div className="flex min-w-0 flex-1 flex-col items-start gap-[14px] lg:gap-6">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-2 text-[14px] font-semibold text-brand-teal">
                <li>
                  <Link href="/press" className="hover:underline">
                    Press releases
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li className="tabular-nums text-content-secondary">{release.id}</li>
              </ol>
            </nav>
            <div className="flex flex-wrap items-center gap-[10px]">
              <span className="rounded-full border-[1.5px] bg-white px-4 py-[7px] text-[14px] font-semibold" style={NOTICE_TAG}>
                {release.notice}
              </span>
              <time dateTime={release.date} className="text-[14px] text-content-secondary">
                {formatReleaseDate(release.date)}
              </time>
            </div>
            <h1 className="max-w-[931px] font-heading text-[28px] font-semibold leading-[38px] text-brand-dark lg:text-[44px] lg:leading-[58px]">{release.headline}</h1>
            <p className="max-w-[760px] text-[18px] leading-[29px] text-text-default lg:text-[20px] lg:leading-[32px]">{release.subheadline}</p>
          </div>
          {/* The paper-plane mascot from the Contact us hero: decoration only, no words, desktop only. */}
          <div aria-hidden="true" className="hidden shrink-0 lg:block lg:w-[200px] xl:w-[260px]">
            <Image src="/images/contact-us/contact-hero.webp" alt="" width={2664} height={2356} sizes="(min-width: 1280px) 260px, 200px" className="h-auto w-full" />
          </div>
        </div>
      </section>

      <article>
        <Section bg="white" className="px-5 pb-10 pt-10 lg:px-24 lg:pb-16 lg:pt-[80px]">
          <div className={COLUMN}>
            <p className={LEAD}>
              <strong className="font-bold text-brand-dark">{formatDateline(release)}</strong> {release.lead}
            </p>
            <section aria-labelledby="context-heading" className="flex w-full flex-col items-start gap-5 lg:gap-6">
              <h2 id="context-heading" className={`mt-2 lg:mt-4 ${H2}`}>{ctx.heading}</h2>
              {ctx.intro ? <p className={BODY}>{ctx.intro}</p> : null}
              {ctx.highlights?.length ? <ReleaseHighlights items={ctx.highlights} /> : null}
              {ctx.blocks.map((b) => (
                <div key={b.heading} className="flex w-full flex-col items-start gap-3 lg:gap-4">
                  <h3 className={H3}>{b.heading}</h3>
                  {b.text ? <p className={BODY}>{b.text}</p> : null}
                  {b.steps ? <ScheduleRail steps={b.steps} /> : null}
                  {b.bullets ? <CheckList items={b.bullets} /> : null}
                </div>
              ))}
            </section>
          </div>
        </Section>

        <section className="px-5 py-10 lg:px-24 lg:py-16" style={{ background: BAND }}>
          <div className="mx-auto w-full max-w-[720px]">
            <PullQuote quote={release.quote} />
          </div>
        </section>

        <Section bg="white" className="px-5 pb-8 pt-10 lg:px-24 lg:pb-[80px] lg:pt-[64px]">
          <div className={COLUMN}>
            <section aria-labelledby="next-steps-heading" className="flex w-full flex-col items-start gap-5 lg:gap-6">
              <h2 id="next-steps-heading" className={H2}>{release.nextSteps.heading}</h2>
              {/* Paragraphs of one section sit closer together than the section's heading, text and buttons. */}
              <div className="flex w-full flex-col gap-3 lg:gap-4">
                {release.nextSteps.paragraphs.map((p) => (
                  <p key={p} className={BODY}>{p}</p>
                ))}
              </div>
              <NextStepLinks links={release.nextSteps.links} />
            </section>
            <AboutPanel />
            <section id="media-contact" aria-labelledby="contact-heading" className="flex w-full scroll-mt-28 flex-col items-start gap-5 lg:gap-6">
              <h2 id="contact-heading" className={H2}>Media contact</h2>
              <MediaContactCards />
            </section>
          </div>
        </Section>
      </article>

      {others.length > 0 ? (
        <Section className="px-5 pb-12 pt-4 lg:px-[84px] lg:pb-[72px]">
          <div className="mx-auto flex max-w-[1248px] flex-col gap-6 lg:gap-8">
            <h2 className="font-heading text-[24px] font-semibold leading-[32px] text-brand-dark lg:text-[32px] lg:leading-[40px]">More press releases</h2>
            <RevealStagger className="grid w-full grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 sm:gap-y-12 lg:grid-cols-3">
              {others.map((r) => (
                <ReleaseCard key={r.slug} release={r} as="h3" />
              ))}
            </RevealStagger>
          </div>
        </Section>
      ) : null}
      <CtaPanel heading={c.heading} body={c.body} label={c.label} href={c.href} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'NewsArticle',
              headline: release.headline,
              description: release.metaDescription,
              datePublished: release.date,
              mainEntityOfPage: `${SITE}/press/${release.slug}`,
              author: { '@type': 'Organization', name: 'CognitiveBotics' },
              publisher: { '@type': 'Organization', name: 'CognitiveBotics' },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Press releases', item: `${SITE}/press` },
                { '@type': 'ListItem', position: 2, name: release.headline, item: `${SITE}/press/${release.slug}` },
              ],
            },
          ],
        }}
      />
    </>
  );
}
