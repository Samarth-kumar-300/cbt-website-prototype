import Link from "next/link";
import type { Story } from "@/lib/testimonial-stories";
import { JumpBar } from "./JumpBar";
import { buildSections, jumpLinks, type Block } from "./sections";
import { StoryBlock } from "./StoryBlock";

function NextStep({ next }: { next: Block["next"] }) {
  return (
    <Link
      href={next.href}
      className="group inline-flex min-h-[44px] w-fit items-center gap-2 text-[14px] font-semibold leading-[22px] text-content-brand underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-teal"
    >
      {next.label}
      <svg
        viewBox="0 0 24 24"
        width="16"
        height="16"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="transition-transform group-hover:translate-x-1"
      >
        <path d="M4 12h16m0 0-6-6m6 6-6 6" />
      </svg>
    </Link>
  );
}

const SCROLL_MARGIN = "scroll-mt-[calc(var(--header-h)+72px)]";

export function TestimonialsSections({
  stories,
}: {
  stories: readonly Story[];
}) {
  const sections = buildSections(stories);
  return (
    <div className="mx-auto flex max-w-[1248px] flex-col">
      <JumpBar links={jumpLinks(sections)} />
      <div className="mt-4 flex flex-col gap-10 lg:mt-7 lg:gap-14">
        {sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`${section.id}-heading`}
            className={`flex flex-col gap-8 ${SCROLL_MARGIN}`}
          >
            <header className="flex flex-col gap-2">
              <h2
                id={`${section.id}-heading`}
                className="font-heading text-[28px] font-semibold leading-[38px] text-brand-teal lg:text-[32px] lg:leading-[44px]"
              >
                {section.title}
              </h2>
              <p className="m-0 text-[16px] leading-[26px] text-text-default">
                {section.intro}
              </p>
            </header>
            {section.blocks.map((block, i) => (
              <div key={i} className="flex flex-col gap-6">
                <StoryBlock stories={block.stories} />
                <NextStep next={block.next} />
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
