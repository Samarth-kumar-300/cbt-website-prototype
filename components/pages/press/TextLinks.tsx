import Link from 'next/link';
import type { PressLink } from './content';
import { BODY } from './styles';

// The next-step links as plain underlined text links, one per line.
const LINK = 'font-semibold text-brand-teal underline underline-offset-2 hover:text-brand-dark';

export function TextLinks({ links }: { links: readonly PressLink[] }) {
  return (
    <ul className={`flex w-full flex-col gap-2 ${BODY}`}>
      {links.map((l) => {
        const external = l.href.startsWith('http');
        return (
          <li key={l.href}>
            {external ? (
              <a href={l.href} target="_blank" rel="noopener noreferrer" className={LINK}>{l.label}</a>
            ) : (
              <Link href={l.href} className={LINK}>{l.label}</Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
