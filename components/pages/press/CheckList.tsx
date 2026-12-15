import { Check } from '@/components/pages/pricing/sections/Check';
import { BODY } from './styles';

// Bullets as the tick panel on the pricing pages (Gets): a tinted rounded box, a teal tick before each line.
export function CheckList({ items }: { items: readonly string[] }) {
  return (
    <ul className="flex w-full flex-col gap-3 rounded-[20px] bg-brand-subtle-bg p-5 lg:gap-4 lg:p-6">
      {items.map((item) => (
        <li key={item} className={`flex gap-3 ${BODY}`}>
          <Check />
          {item}
        </li>
      ))}
    </ul>
  );
}
