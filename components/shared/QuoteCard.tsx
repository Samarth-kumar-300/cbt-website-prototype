import Image from 'next/image';
import type { ReactNode, Ref } from 'react';
import type { Testimonial } from '@/lib/testimonials';

/** What the card needs from a quote. A Testimonial fits; `avatar` may be left out, and then the speaker's initials show. */
export type QuoteCardQuote = Pick<Testimonial, 'name' | 'role' | 'color' | 'text'> & { readonly avatar?: string };

/** "Rohan Nair" gives "RN"; one name gives one letter; a long name uses the first and the last. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  if (words.length === 1) return words[0][0].toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

type Props = {
  quote: QuoteCardQuote;
  clamp?: boolean | 4;
  /** Rendered between the quote and the name, e.g. a Read more button. */
  after?: ReactNode;
  /** The 1.5px stroke the home page testimonial cards carry. */
  bordered?: boolean;
  /** The quote text element, for a caller that eases its height when the clamp is lifted. */
  textRef?: Ref<HTMLQuoteElement>;
};

export function QuoteCard({ quote, clamp = false, after, bordered = false, textRef }: Props) {
  return (
    <figure className={`m-0 flex h-full w-full flex-col gap-[14px] rounded-[20px] bg-white px-5 pb-[22px] pt-[34px] shadow-[0px_6px_20px_0px_rgba(15,74,77,0.05)] lg:px-6 ${bordered ? 'border-[1.5px] border-[#e4ded4]' : ''}`}>
      <span
        aria-hidden="true"
        className="block h-[17px] w-[21px] font-heading text-[54px] font-extrabold leading-[17px]"
        style={{ color: quote.color }}
      >
        “
      </span>
      <blockquote ref={textRef} className={`m-0 text-[14px] leading-[22px] text-text-default lg:text-[16px] lg:leading-[24px] ${clamp === 4 ? 'line-clamp-4' : clamp ? 'line-clamp-6' : ''}`}>
        {quote.text}
      </blockquote>
      {after}
      <figcaption className="mt-auto flex items-center gap-3">
        {quote.avatar ? (
          <Image
            src={`/images/homepage/avatars/${quote.avatar}.webp`}
            alt=""
            width={48}
            height={48}
            className="size-12 shrink-0 rounded-full ring-1 ring-[#e4ded4]"
          />
        ) : (
          <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-subtle-bg font-heading text-[16px] font-bold text-brand-teal ring-1 ring-[#e4ded4]">
            {initials(quote.name)}
          </span>
        )}
        <span className="flex min-w-0 flex-col gap-[2px]">
          <span className="font-heading text-[14px] font-bold leading-[normal] text-brand-teal">{quote.name}</span>
          <span className="text-[14px] leading-[21px] text-[#646871]">{quote.role}</span>
        </span>
      </figcaption>
    </figure>
  );
}
