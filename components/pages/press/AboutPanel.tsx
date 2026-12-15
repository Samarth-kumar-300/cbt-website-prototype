import { BOILERPLATE } from './content';
import { BODY, H2 } from './styles';

// The About boilerplate in a tinted panel (the box the pricing pages use).
export function AboutPanel() {
  return (
    <section id="about" aria-labelledby="about-heading" className="flex w-full scroll-mt-28 flex-col items-start gap-4 rounded-[24px] bg-brand-subtle-bg p-5 lg:gap-5 lg:p-8">
      <h2 id="about-heading" className={H2}>About CognitiveBotics</h2>
      <p className={BODY}>{BOILERPLATE}</p>
    </section>
  );
}
