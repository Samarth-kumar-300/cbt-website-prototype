import { MEDIA_CONTACT, telHref } from './content';

// The media contact in the two info cards the Contact us page uses for its offices: a tinted, bordered card with a
// round icon (the colours are that page's blue and amber pairs). On a phone the cards lose their border, as there.
const CARD = 'flex flex-1 items-start gap-[14px] rounded-[20px] border-0 px-[18px] py-5 lg:border-[1.5px] lg:px-6 lg:py-[26px]';
const ICON = 'flex size-9 shrink-0 items-center justify-center rounded-full lg:size-10';
const TEXT = 'min-w-0 flex-1 text-[14px] leading-[22px] text-text-default lg:text-[18px] lg:leading-[27px] [overflow-wrap:anywhere]';
const LINK = 'font-semibold text-brand-teal underline';

function CardIcon({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ color }}>
      {children}
    </svg>
  );
}

export function MediaContactCards() {
  const c = MEDIA_CONTACT;
  return (
    <div className="flex w-full flex-col gap-[14px] lg:flex-row lg:items-start lg:gap-6">
      <div className={CARD} style={{ backgroundColor: '#f4fafe', borderColor: '#cfe6f3' }}>
        <span className={ICON} style={{ backgroundColor: '#f0f9ff' }}>
          <CardIcon color="#0369a1">
            <path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </CardIcon>
        </span>
        <p className={TEXT}>
          <span className="block font-semibold text-brand-dark">{c.name}</span>
          <span className="block">{c.title}</span>
          <a href={`mailto:${c.email}`} className={LINK}>{c.email}</a>
        </p>
      </div>
      <div className={CARD} style={{ backgroundColor: '#fffcf2', borderColor: '#efe3be' }}>
        <span className={ICON} style={{ backgroundColor: '#fffbeb' }}>
          <CardIcon color="#b45309">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" />
          </CardIcon>
        </span>
        <p className={TEXT}>
          <span className="block font-semibold text-brand-dark">Phone</span>
          <a href={telHref(c.phone)} className={LINK}>{c.phone}</a>
        </p>
      </div>
    </div>
  );
}
