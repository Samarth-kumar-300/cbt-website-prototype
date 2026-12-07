import { CtaPanel } from '@/components/shared/CtaPanel';
import { PageHero } from '@/components/shared/PageHero';
import { BlogIndex } from './BlogIndex';
import { blogContent as c } from './content';
import { POSTS } from './posts';

export function BlogPage() {
  return (
    <>
      <PageHero title={c.title} subtitle={c.subtitle} />
      <section className="px-5 py-12 lg:px-[84px] lg:py-[84px]">
        <div className="mx-auto max-w-[1248px]">
          <BlogIndex posts={POSTS} />
        </div>
      </section>
      <CtaPanel heading={c.cta.heading} body={c.cta.body} label={c.cta.label} href={c.cta.href} />
    </>
  );
}
