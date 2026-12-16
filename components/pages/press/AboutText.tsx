import { BOILERPLATE } from './content';
import { BODY, H2 } from './styles';

// The About boilerplate as a heading and a paragraph. No panel, no logo.
export function AboutText() {
  return (
    <section id="about" aria-labelledby="about-heading" className="flex w-full scroll-mt-28 flex-col items-start gap-3 lg:gap-4">
      <h2 id="about-heading" className={H2}>About CognitiveBotics</h2>
      <p className={BODY}>{BOILERPLATE}</p>
    </section>
  );
}
