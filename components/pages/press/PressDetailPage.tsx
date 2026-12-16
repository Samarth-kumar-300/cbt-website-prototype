import Link from 'next/link';
import { SITE } from '@/components/pages/blog/content';
import { JsonLd } from '@/components/shared/JsonLd';
import { Section } from '@/components/shared/Section';
import { AboutText } from './AboutText';
import { BulletList } from './BulletList';
import { ContactText } from './ContactText';
import { formatDateline, formatReleaseDate, type Release } from './content';
import { SideQuote } from './SideQuote';
import { SideVideo } from './SideVideo';
import { TextLinks } from './TextLinks';
import { KIND_LABEL, resolveThumbnail } from './thumbnail/resolve';
import { BODY, H2, H3, LEAD } from './styles';

// The standard press release template, text only: the gradient banner, then the article. The article keeps the order of the
// press release structure (lead, Body section 1, quote, Body section 2, About, media contact). The quote, and the video of a
// video release, sit in a side column. There are no cards, panels, buttons or illustrations on the page.
// The notice tag uses the purple of the blog's audience tags.
const NOTICE_TAG = { borderColor: '#ddbce0', color: '#9a3fa0' } as const;

export function PressDetailPage({ release }: { release: Release }) {
  const ctx = release.context;
  return (
    <>
      <section
        className="px-5 pb-9 pt-[116px] [overflow-wrap:anywhere] lg:px-24 lg:pb-16 lg:pt-[150px]"
        style={{ background: 'linear-gradient(90deg, #e4f2ef 0%, #f1f7f4 60%, #faf6f0 100%)' }}
      >
        <div className="mx-auto max-w-[1248px]">
          <div className="flex min-w-0 flex-col items-start gap-[14px] lg:gap-6">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-2 text-[14px] font-semibold text-brand-teal">
                <li>
                  <Link href="/press" className="hover:underline">
                    Press releases
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li className="text-content-secondary">{KIND_LABEL[resolveThumbnail(release).kind]}</li>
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
        </div>
      </section>

      <article>
        <Section bg="white" className="px-5 pb-12 pt-10 lg:px-24 lg:pb-[80px] lg:pt-[80px]">
          {/* One template for both formats. On a phone: body 1, the side items, then the rest. From lg: the text in the left column,
              the side items (video, then quote) in a sticky right column that spans both text parts. */}
          <div className="mx-auto grid w-full max-w-[1100px] grid-cols-1 gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-y-12">
            <div className="flex min-w-0 flex-col items-start gap-5 lg:gap-6">
              <p className={LEAD}>
                <strong className="font-bold text-brand-dark">{formatDateline(release)}</strong> {release.lead}
              </p>
              <section aria-labelledby="context-heading" className="flex w-full flex-col items-start gap-5 lg:gap-6">
                <h2 id="context-heading" className={`mt-2 lg:mt-4 ${H2}`}>{ctx.heading}</h2>
                {ctx.intro ? <p className={BODY}>{ctx.intro}</p> : null}
                {ctx.blocks.map((b) => (
                  <div key={b.heading} className="flex w-full flex-col items-start gap-3 lg:gap-4">
                    <h3 className={H3}>{b.heading}</h3>
                    {b.text ? <p className={BODY}>{b.text}</p> : null}
                    {b.bullets ? <BulletList items={b.bullets} /> : null}
                  </div>
                ))}
              </section>
            </div>

            <aside aria-label="Quote and media" data-format={release.format} className="flex min-w-0 flex-col gap-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start lg:sticky lg:top-28">
              {release.format === 'video' && release.video ? <SideVideo video={release.video} /> : null}
              <SideQuote quote={release.quote} />
            </aside>

            <div className="flex min-w-0 flex-col items-start gap-8 lg:gap-10">
              <section aria-labelledby="next-steps-heading" className="flex w-full flex-col items-start gap-5 lg:gap-6">
                <h2 id="next-steps-heading" className={H2}>{release.nextSteps.heading}</h2>
                {/* Paragraphs of one section sit closer together than the section's heading, text and links. */}
                <div className="flex w-full flex-col gap-3 lg:gap-4">
                  {release.nextSteps.paragraphs.map((p) => (
                    <p key={p} className={BODY}>{p}</p>
                  ))}
                </div>
                <TextLinks links={release.nextSteps.links} />
              </section>
              <AboutText />
              <ContactText />
            </div>
          </div>
        </Section>
      </article>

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
