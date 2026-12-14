import Image from "next/image";
import { Button } from "@/components/shared/Button";
import { Reveal } from "@/components/shared/Reveal";
import { RevealStagger } from "@/components/shared/RevealStagger";
import { TextReveal } from "@/components/shared/TextReveal";
import type { ReactNode } from "react";

const svgProps = {
  viewBox: "0 0 24 24",
  width: 20,
  height: 20,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

const pills: { label: string; icon: ReactNode }[] = [
  {
    label: "Guide inclusive practice",
    icon: <svg {...svgProps}><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z" /></svg>,
  },
  {
    label: "Support school leaders",
    icon: <svg {...svgProps}><path d="M10 3.5 8.7 6.6 5.5 7l2.4 2.2-.7 3.2L10 10.8l2.8 1.6-.7-3.2L14.5 7l-3.2-.4zM17 14l.9 2.1 2.1.3-1.6 1.5.4 2.1-1.8-1-1.9 1 .4-2.1L14 16.4l2.1-.3z" /></svg>,
  },
  {
    label: "Connect schools and families",
    icon: <svg {...svgProps}><circle cx="9" cy="8" r="3.2" /><path d="M3 20a6 6 0 0 1 12 0M16.5 5.2a3.2 3.2 0 0 1 0 5.6M18 14.4a6 6 0 0 1 3 5.6" /></svg>,
  },
];

const metrics: { value: string; label: string }[] = [
  { value: "24", label: "independent" },
  { value: "3", label: "prompted" },
  { value: "7", label: "days played" },
  { value: "75%", label: "first try rate" },
];

const facts: { value: string; label: string; icon: ReactNode }[] = [
  { value: "450+", label: "learning objectives", icon: <svg {...svgProps} width={26} height={26}><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z" /></svg> },
  { value: "1,800+", label: "structured tasks", icon: <svg {...svgProps} width={26} height={26}><path d="M10 4h4a2 2 0 0 1 2 2v1h2a2 2 0 0 1 2 2v2h-2a2 2 0 0 0 0 4h2v2a2 2 0 0 1-2 2h-3v-2a2 2 0 0 0-4 0v2H6a2 2 0 0 1-2-2v-3h2a2 2 0 0 0 0-4H4V9a2 2 0 0 1 2-2h2V6a2 2 0 0 1 2-2z" /></svg> },
  { value: "10", label: "skill areas", icon: <svg {...svgProps} width={26} height={26}><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></svg> },
  { value: "3 weeks", label: "to go live", icon: <svg {...svgProps} width={26} height={26}><path d="M14.5 4.5c3 0 5 2 5 5-1.500 3-4.500 5.500-7.500 6.500l-4-4c1-3 3.500-6 6.500-7.500zM8 12.500l-3.500 1 2-3.500M11.500 16 10.500 19.500l3.500-2M5 19c0-1.700.8-2.500 2-2.500" /></svg> },
];

// Six readings of the first-try rate over the last six weeks, drawn on a 0 to 100 grid.
const trend = [14, 22, 30, 38, 50, 66];

function TrendChart() {
  const w = 400;
  const h = 130;
  const pad = 14;
  const pts = trend.map((v, i) => [pad + (i * (w - pad * 2)) / (trend.length - 1), h - pad - (v / 100) * (h - pad * 2)] as const);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full" role="img" aria-label="First try rate rising over the last six weeks">
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="#a14da5" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="6" fill="#fff" stroke="#a14da5" strokeWidth="2.5" />
      ))}
    </svg>
  );
}

export function MentorNetwork() {
  return (
    <section className="bg-brand-subtle-bg px-5 py-14 lg:px-24 lg:py-[90px]">
      <div className="mx-auto flex max-w-[1248px] flex-col gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
        <div className="flex w-full flex-col items-start gap-4 lg:max-w-[560px] lg:gap-5">
          <p className="font-heading text-[14px] font-semibold leading-[18px] tracking-[1.2px] text-content-brand-secondary lg:text-[18px] lg:font-bold lg:leading-[24px] lg:tracking-normal">
            FOR SCHOOL AND EDUCATION LEADERS
          </p>
          <TextReveal as="h2" split="words" trigger="scroll" className="font-heading text-[24px] font-semibold leading-[32px] text-brand-teal lg:text-[40px] lg:leading-[48px]">
            {"Join the CognitiveBotics Bloom mentor network"}
          </TextReveal>
          <p className="text-[14px] leading-[22px] text-text-default lg:text-[18px] lg:leading-[27px]">
            Join the{" "}
            <span className="font-semibold text-content-brand-secondary">CognitiveBotics Bloom</span>{" "}
            mentor network and share your expertise with schools across India adopting inclusive learning practices.
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-3">
            {pills.map((p) => (
              <li key={p.label} className="flex items-center gap-2 text-[14px] font-semibold leading-[20px] text-brand-teal lg:text-[16px]">
                <span className="text-content-brand-secondary">{p.icon}</span>
                {p.label}
              </li>
            ))}
          </ul>
          <Button href="/contact-us" size="lg" arrow className="mt-2">
            Join the mentor network
          </Button>
        </div>

        <div className="w-full lg:max-w-[600px] lg:flex-1">
          <div className="relative mb-3 flex items-center justify-between gap-4">
            <p className="font-heading text-[14px] font-bold leading-[20px] text-brand-teal lg:text-[16px]">What you see in every CognitiveBotics Bloom school</p>
            <div className="relative hidden h-[70px] w-[90px] shrink-0 lg:block">
              <Image src="/images/therapy-centres/clinical-mascot-v2.webp" alt="" fill sizes="90px" className="object-contain" />
            </div>
          </div>
          <Reveal>
            <div className="rounded-[20px] border border-[#e4ded4] bg-white p-5 shadow-[0px_6px_20px_0px_rgba(15,74,77,0.05)] lg:p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="font-heading text-[18px] font-semibold leading-[26px] text-brand-dark lg:text-[20px]">Identify numbers</p>
                <span className="rounded-full bg-brand-teal-100 px-3 py-1 text-[12px] font-semibold leading-[16px] text-brand-teal">In progress</span>
              </div>
              <dl className="mt-5 grid grid-cols-4 gap-2">
                {metrics.map((m) => (
                  <div key={m.label}>
                    <dd className="font-heading text-[24px] font-semibold leading-[30px] text-brand-dark lg:text-[28px]">{m.value}</dd>
                    <dt className="text-[12px] leading-[16px] text-text-secondary lg:text-[13px]">{m.label}</dt>
                  </div>
                ))}
              </dl>
              <p className="mt-5 text-[12px] font-semibold leading-[16px] text-brand-teal lg:text-[13px]">First try rate, last 6 weeks</p>
              <div className="mt-2">
                <TrendChart />
              </div>
            </div>
          </Reveal>
          <RevealStagger className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5">
            {facts.map((f) => (
              <div key={f.label} className="flex items-center gap-3">
                <span className="text-content-brand-secondary">{f.icon}</span>
                <p className="text-[13px] leading-[19px] text-text-secondary lg:text-[14px]">
                  <span className="block font-heading text-[18px] font-semibold leading-[24px] text-brand-dark lg:text-[20px]">{f.value}</span>
                  {f.label}
                </p>
              </div>
            ))}
          </RevealStagger>
        </div>
      </div>
    </section>
  );
}
