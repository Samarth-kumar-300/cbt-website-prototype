import type { Release } from './content';

// The executive quote as text on the side, set apart by type alone: a large purple opening mark, the quote in the heading font
// and brand teal, then the name in purple and the role in grey. No card, band, avatar or side stripe.
export function SideQuote({ quote }: { quote: Release['quote'] }) {
  return (
    <figure className="m-0 flex flex-col gap-2">
      <span aria-hidden="true" className="select-none font-heading text-[72px] font-bold leading-[56px] text-[#a14da5] lg:text-[88px] lg:leading-[68px]">“</span>
      <blockquote className="font-heading text-[22px] font-semibold leading-[32px] text-brand-teal lg:text-[26px] lg:leading-[38px]">
        <p>{quote.text}</p>
      </blockquote>
      <figcaption className="mt-2 text-[15px] leading-[24px] text-content-secondary lg:text-[16px]">
        <span className="block font-heading text-[16px] font-bold text-[#9a3fa0] lg:text-[18px]">{quote.name}</span>
        <span className="block">{`${quote.title} at ${quote.organisation}`}</span>
      </figcaption>
    </figure>
  );
}
