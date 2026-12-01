import { SECONDARY_HOVER } from '@/components/shared/Button';

/** The Show N more button under a block's grid of cards. Same outline style as the design system's secondary button. */
export function ShowMoreButton({ hidden, controls, onPress }: { hidden: number; controls: string; onPress: () => void }) {
  return (
    <button
      type="button"
      aria-expanded={false}
      aria-controls={controls}
      onClick={onPress}
      className={`inline-flex min-h-[44px] w-fit cursor-pointer items-center rounded-full border-[1.5px] border-brand-teal bg-transparent px-6 text-[16px] font-semibold text-content-brand ${SECONDARY_HOVER} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-teal`}
    >
      Show {hidden} more
    </button>
  );
}
