import type { Metadata } from 'next';
import { PressPage } from '@/components/pages/press/PressPage';
import { PRESS_PAGE } from '@/components/pages/press/content';

export const metadata: Metadata = {
  title: PRESS_PAGE.metaTitle,
  description: PRESS_PAGE.metaDescription,
  alternates: { canonical: '/press' },
};

export default function Page() {
  return <PressPage />;
}
