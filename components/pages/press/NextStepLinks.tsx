import { Button } from '@/components/shared/Button';
import type { PressLink } from './content';

// The next-step links as the library CTA buttons: the first is the solid primary button, any others the outline secondary,
// each with an arrow. Labels are kept short (24 characters or fewer, checked in a test) because a button never wraps.
export function NextStepLinks({ links }: { links: readonly PressLink[] }) {
  return (
    <ul className="flex w-full flex-wrap gap-3 lg:gap-4">
      {links.map((l, i) => (
        <li key={l.href}>
          <Button href={l.href} variant={i === 0 ? 'solid' : 'outline'} arrow external={l.href.startsWith('http')}>
            {l.label}
          </Button>
        </li>
      ))}
    </ul>
  );
}
