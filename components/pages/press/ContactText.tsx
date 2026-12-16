import { MEDIA_CONTACT, telHref } from './content';
import { BODY, H2 } from './styles';

// The media contact as plain lines: name, title, email, phone. No cards, no icons.
const LINK = 'font-semibold text-brand-teal underline underline-offset-2 [overflow-wrap:anywhere]';

export function ContactText() {
  const c = MEDIA_CONTACT;
  return (
    <section id="media-contact" aria-labelledby="contact-heading" className="flex w-full scroll-mt-28 flex-col items-start gap-3 lg:gap-4">
      <h2 id="contact-heading" className={H2}>Media contact</h2>
      <p className={BODY}>
        <span className="block font-semibold text-brand-dark">{c.name}</span>
        <span className="block">{c.title}</span>
        <a href={`mailto:${c.email}`} className={LINK}>{c.email}</a>
        <br />
        <a href={telHref(c.phone)} className={LINK}>{c.phone}</a>
      </p>
    </section>
  );
}
