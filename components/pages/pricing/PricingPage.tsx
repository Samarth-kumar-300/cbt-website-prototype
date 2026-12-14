import { CtaPanel } from '@/components/shared/CtaPanel';
import { JsonLd } from '@/components/shared/JsonLd';
import { TestimonialsSection } from '@/components/shared/TestimonialsSection';
import { AudienceTabs } from './AudienceTabs';
import { AUDIENCE_IDS, DEFAULT_AUDIENCE, audiences, type Audience, type AudienceId } from './content';
import { pricingJsonLd } from './seo';
import { Faq } from './sections/Faq';
import { Gets } from './sections/Gets';
import { Hero } from './sections/Hero';
import { Intro } from './sections/Intro';
import { ParentsPanel } from './sections/ParentsPanel';
import { Plans } from './sections/Plans';

function AudiencePanel({ a }: { a: Audience }) {
  return (
    <>
      <Intro a={a} />
      <Gets a={a} />
      <Plans a={a} />
      <ParentsPanel />
      <TestimonialsSection />
      <Faq a={a} />
      <CtaPanel heading={a.cta.heading} body={a.cta.body} label={a.cta.label} href={a.cta.href} wideBody />
    </>
  );
}

export function PricingPage({ initial = DEFAULT_AUDIENCE }: { initial?: AudienceId }) {
  return (
    <>
      <Hero />
      <AudienceTabs
        initial={initial}
        tabs={AUDIENCE_IDS.map((id) => ({ id, label: audiences[id].tabLabel }))}
        panels={{
          'therapy-centres': <AudiencePanel a={audiences['therapy-centres']} />,
          schools: <AudiencePanel a={audiences.schools} />,
        }}
      />
      <JsonLd data={pricingJsonLd()} />
    </>
  );
}
