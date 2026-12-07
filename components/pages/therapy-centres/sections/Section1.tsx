import { TextReveal } from "@/components/shared/TextReveal";
import Link from "next/link";
import Image from "next/image";
import { MotionImage } from "@/components/shared/MotionImage";

export function Section1() {
  return (
    <section className="px-5 pb-14 pt-8 lg:px-24 lg:pb-[76px] lg:pt-4">
    <div
      className="mx-auto flex max-w-[1248px] flex-col items-center gap-9 rounded-[24px] px-[22px] py-9 lg:flex-row lg:gap-16 lg:rounded-[32px] lg:px-16 lg:py-14"
      style={{ background: "linear-gradient(90deg, #f6e8f7 0%, #ead3ee 55%, #ddecea 100%)" }}
    >
      <div className="flex flex-col items-start gap-6 lg:min-w-0 lg:flex-1 lg:gap-6">
        <TextReveal as="h2" split="words" trigger="scroll" className="font-heading text-[24px] font-semibold leading-[32px] text-brand-teal lg:text-[40px] lg:leading-[48px]">{"What we believe"}</TextReveal>
        <div className="flex flex-col items-start gap-3 lg:gap-[22px]">
          <p className="text-[14px] leading-[22px] text-text-default lg:text-[22px] lg:leading-[33px]">
            <span className="font-semibold text-content-brand-secondary">CognitiveBotics</span>{" "}
            is autism therapy software that helps your centre plan sessions,
            set home programmes for parents and track each child&apos;s progress
            across therapy, home and school.
          </p>
          <div className="hidden lg:block">
            <Link
              className="btn inline-flex items-center rounded-full whitespace-nowrap font-semibold gap-[8px] py-[14px] px-6 text-[16px] bg-brand-teal text-content-knockout transition-colors hover:bg-[#0f4548] mt-2"
              href="/contact-us"
            >
              Your workflow, made simpler
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 12h16m0 0-6-6m6 6-6 6"></path>
              </svg>
            </Link>
          </div>
        </div>
      </div>
      <MotionImage enter="curtain" className="relative aspect-[1920/1140] w-full max-w-none shrink-0 lg:mx-0 lg:aspect-[1920/1140] lg:w-[clamp(380px,42.2vw,608px)] lg:max-w-none">
        <Image
          src="/images/therapy-centres/what-we-believe-devices.webp"
          alt="CognitiveBotics shown on a laptop, phone and tablet for therapists, parents and children"
          fill
          sizes="100vw"
          className="object-contain"
        />
      </MotionImage>
      <Link
        href="/contact-us"
        className="btn inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-brand-teal px-6 py-[14px] text-[16px] font-semibold text-content-knockout transition-colors hover:bg-[#0f4548] lg:hidden"
      >
        Your workflow, made simpler
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 12h16m0 0-6-6m6 6-6 6"></path>
        </svg>
      </Link>
    </div>
    </section>
  );
}
