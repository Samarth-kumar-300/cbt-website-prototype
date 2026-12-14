import Image from "next/image";
import { SKILLS } from "@/lib/skills";
import { TextReveal } from "./TextReveal";

export const SKILLS_HEADING = "Skills empowering every child’s journey";

// The illustrated skills cards from Therapy Centres. Nothing here moves with the page scroll:
// tablet and desktop show a grid, and a phone shows one row the visitor swipes with a finger.
export function SkillsScroller({
  heading = SKILLS_HEADING,
  className = "bg-white px-5 pt-14 pb-14 lg:px-24 lg:pt-8 lg:pb-24",
}: {
  heading?: string;
  className?: string;
}) {
  return (
    <section className={className}>
      <div className="mx-auto max-w-[1248px]">
        <TextReveal as="h2" split="words" trigger="scroll" className="max-w-[900px] font-heading text-[24px] font-semibold leading-[32px] text-content-brand-alt lg:text-[40px] lg:leading-[48px] lg:text-brand-teal">{heading}</TextReveal>
        <div
          role="region"
          aria-label="Skills"
          tabIndex={0}
          className="skills-row mt-6 -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-teal md:mx-0 md:grid md:snap-none md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-5 lg:gap-5"
        >
          {SKILLS.map((s) => (
            <div key={s.id} className="flex w-[211px] shrink-0 snap-start flex-col items-start gap-[10px] rounded-[16px] border border-[#e4edea] bg-white p-[14px] transition-colors md:w-auto md:shrink md:items-center md:gap-[14px] md:rounded-[18px] md:border-brand-teal-100 md:px-5 md:pt-5 md:pb-[22px] md:hover:bg-background-brand-subtle">
              <div data-motion-image className="relative h-[137px] w-full shrink-0 overflow-hidden rounded-[12px] md:h-[180px] md:rounded-none">
                <Image src={s.image} alt={s.alt} fill sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 211px" className="object-contain" />
              </div>
              <p className="w-full font-heading text-[16px] font-bold leading-[27px] text-content-brand-alt md:text-[18px] md:leading-[26px] lg:text-[20px] md:text-brand-teal">
                {s.title}
              </p>
              <p className="w-full text-balance text-[14px] leading-[20px] text-text-secondary md:text-[16px] md:leading-[24px] lg:text-[18px] lg:leading-[27px] md:text-text-default">
                {s.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
