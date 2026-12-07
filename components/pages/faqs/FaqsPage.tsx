import { CtaPanel } from '@/components/shared/CtaPanel';
import { JsonLd } from '@/components/shared/JsonLd';
import { PageHero } from '@/components/shared/PageHero';
import { FAQ_LAST_UPDATED, FAQ_SETS, faqPageJsonLd } from '@/lib/faq-sets';
import { faqsContent as c } from './content';
import { FaqTabs } from './FaqTabs';

export function FaqsPage() {
  return (
    <>
      <PageHero title={c.title} subtitle={c.subtitle} />
      <section className="px-5 py-12 lg:px-[84px] lg:py-[84px]">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-8">
          <FaqTabs sets={FAQ_SETS} />
          <p className="text-[14px] text-content-secondary">Last updated: {FAQ_LAST_UPDATED}</p>
        </div>
      </section>
      <CtaPanel heading={c.cta.heading} body={c.cta.body} label={c.cta.label} href={c.cta.href} />
      <JsonLd data={faqPageJsonLd()} />
    </>
  );
}
