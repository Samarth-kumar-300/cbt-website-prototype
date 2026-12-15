import { QuoteCard } from '@/components/shared/QuoteCard';
import type { Release } from './content';

// The executive quote is the library QuoteCard, the card the home and Try demo pages use, with its 1.5px stroke. The role line
// reads "Title at Organisation", as the structure writes it. The opening mark is the brand purple.
export function PullQuote({ quote }: { quote: Release['quote'] }) {
  return <QuoteCard bordered quote={{ name: quote.name, role: `${quote.title} at ${quote.organisation}`, text: quote.text, color: '#a14da5' }} />;
}
