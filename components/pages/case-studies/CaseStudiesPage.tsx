import { PageHero } from '@/components/shared/PageHero';
import { CaseStudyList } from './CaseStudyList';
import { CASE_STUDIES, caseStudiesContent as c } from './content';

// Case studies only: no research, achievements or closing panel on this page.
export function CaseStudiesPage() {
  return (
    <>
      <PageHero title={c.title} subtitle={c.subtitle} />
      <section className="px-5 py-12 lg:px-[84px] lg:py-[84px]">
        <div className="mx-auto max-w-[1248px]">
          <CaseStudyList studies={CASE_STUDIES} />
        </div>
      </section>
    </>
  );
}
