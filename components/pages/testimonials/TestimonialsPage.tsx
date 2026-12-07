import { CtaPanel } from '@/components/shared/CtaPanel';
import { PageHero } from '@/components/shared/PageHero';
import { STORIES } from '@/lib/testimonial-stories';
import { testimonialsContent as c } from './content';
import { TestimonialsSections } from './TestimonialsSections';

// No review structured data on purpose: Google ignores reviews a company publishes about itself.
export function TestimonialsPage() {
  return (
    <>
      <PageHero title={c.title} subtitle={c.subtitle} />
      <section className="px-5 pb-12 pt-3 lg:px-[84px] lg:pb-[84px] lg:pt-5">
        <TestimonialsSections stories={STORIES} />
      </section>
      <CtaPanel heading={c.cta.heading} body={c.cta.body} label={c.cta.label} href={c.cta.href} />
    </>
  );
}
