import { BODY } from './styles';

// Plain bullets: ordinary list markers, no box, no icons.
export function BulletList({ items }: { items: readonly string[] }) {
  return (
    <ul className={`flex w-full list-disc flex-col gap-2 pl-6 marker:text-brand-teal lg:gap-3 ${BODY}`}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
