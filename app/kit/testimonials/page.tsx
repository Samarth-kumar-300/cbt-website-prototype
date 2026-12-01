import { SAMPLE_SETS } from '@/components/pages/testimonials/kit-fixtures';
import { TestimonialsSections } from '@/components/pages/testimonials/TestimonialsSections';

export const metadata = { title: 'Testimonials kit', robots: { index: false, follow: false } };

// A noindex preview of the story card system with sample stories, to show the grid holds for any number and mix,
// audio cards included. The header is fixed, so the top padding clears it. The samples are not real stories.
export default function TestimonialsKit() {
  return (
    <div className="px-5 pb-12 pt-[116px] lg:px-[84px] lg:pt-[142px]">
      <div className="mx-auto flex max-w-[1248px] flex-col gap-16">
        {SAMPLE_SETS.map((set) => (
          <div key={set.id} data-sample={set.id} className="flex flex-col gap-6 border-t-2 border-dashed border-[#e4ded4] pt-6">
            <h2 className="m-0 font-heading text-[20px] font-semibold leading-[28px] text-text-default">{set.title}</h2>
            <div>
              <TestimonialsSections stories={set.stories} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
