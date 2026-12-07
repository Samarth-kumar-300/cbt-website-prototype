import Image from "next/image";
import Link from "next/link";
import { StoryCard } from "@/components/pages/testimonials/StoryCard";
import { STORIES, type CardStory } from "@/lib/testimonial-stories";
import { TestimonialCarousel } from "./TestimonialCarousel";
import { TestimonialRail } from "./TestimonialRail";
import { TextReveal } from "./TextReveal";

/** The heading, mark and stories shared by every page that shows this section, so they match. */
export const TESTIMONIALS_HEADING = "Real experiences from the families we support";

export const HOME_STORY_IDS = ["ram-kamal", "ram-kumar", "parent-reel", "tejaswi", "mounila", "chandrashekhar"] as const;

export function pickStories(ids: readonly string[]): CardStory[] {
  return ids.map((id) => {
    const s = STORIES.find((x) => x.id === id);
    if (!s || s.kind === "audio") throw new Error(`Unknown story: ${id}`);
    return s;
  });
}

const BACKGROUNDS = {
  gradient: "linear-gradient(90deg, #f8eaf2 0%, #f4eff6 50%, #eaf5f2 100%)",
  "flat-aqua": "var(--color-brand-subtle-bg)",
} as const;

function ViewAll() {
  return (
    <Link href="/testimonials" className="btn inline-flex min-h-[44px] items-center gap-2 font-heading text-[16px] font-semibold text-brand-teal hover:underline lg:text-[20px]">
      View All
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 12h14m0 0-6-6m6 6-6 6" />
      </svg>
    </Link>
  );
}

// The testimonial section: a drifting row of video and written story cards on desktop, a swipeable carousel on mobile.
export function TestimonialsSection({
  heading = TESTIMONIALS_HEADING,
  storyIds = HOME_STORY_IDS,
  showMark = true,
  tone = "gradient",
}: {
  heading?: string;
  storyIds?: readonly string[];
  showMark?: boolean;
  /** `flat-aqua` swaps the gradient for the flat pale teal brand-subtle-bg (Pricing). */
  tone?: "gradient" | "flat-aqua";
}) {
  const stories = pickStories(storyIds);
  return (
    <section style={{ background: BACKGROUNDS[tone] }}>
      <div className="hidden flex-col gap-10 py-[84px] lg:flex">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-6 px-24">
          <TextReveal as="h2" split="words" trigger="scroll" media="(min-width: 1024px)" className="font-heading text-[48px] font-semibold leading-[58px] text-brand-teal">
            {heading}
          </TextReveal>
          {showMark ? <Image src="/images/homepage/home-cb-mark.webp" alt="" width={52} height={47} className="shrink-0" /> : null}
        </div>
        <TestimonialRail stories={stories} />
        <div className="mx-auto flex w-full max-w-[1440px] justify-end px-24">
          <ViewAll />
        </div>
      </div>
      <div className="mx-auto flex max-w-[1440px] flex-col items-start gap-6 px-5 py-14 lg:hidden">
        <TextReveal as="h2" split="words" trigger="scroll" media="(max-width: 1023px)" className="font-heading text-[24px] font-semibold leading-[32px] text-brand-teal">
          {heading}
        </TextReveal>
        <TestimonialCarousel slides={stories.map((s, i) => <StoryCard key={s.id} story={s} position={i} large />)} />
        <div className="flex w-full justify-end">
          <ViewAll />
        </div>
      </div>
    </section>
  );
}
