import type { ScheduleStep } from './content';

// A dated schedule drawn like the home and parents journey rail on a phone: a white numbered disc with a lilac ring, joined
// by a soft lilac line. It is static (no scroll motion), because this page is a document people read and print.
export function ScheduleRail({ steps }: { steps: readonly ScheduleStep[] }) {
  const last = steps.length - 1;
  return (
    <ol className="flex w-full flex-col">
      {steps.map((s, i) => (
        <li key={s.title} className="group grid grid-cols-[32px_minmax(0,1fr)] gap-x-4">
          <span aria-hidden="true" className="relative flex justify-center">
            {i < last ? <span data-track className="absolute bottom-0 left-1/2 top-8 w-[3px] -translate-x-1/2 rounded-full bg-[#f0dff2]" /> : null}
            <span
              data-node
              className="relative z-[1] flex size-8 items-center justify-center rounded-full border-2 border-[#c79acc] bg-white font-heading text-[14px] font-bold leading-none text-[#9a3fa0]"
            >
              {i + 1}
            </span>
          </span>
          <div className="min-w-0 pb-6 pt-[2px] group-last:pb-0">
            <p className="font-heading text-[13px] font-bold leading-[18px] tracking-[0.3px] text-[#9a3fa0]">{s.kicker}</p>
            <p className="font-heading text-[16px] font-bold leading-[22px] text-brand-teal lg:text-[18px] lg:leading-[26px]">{s.title}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
