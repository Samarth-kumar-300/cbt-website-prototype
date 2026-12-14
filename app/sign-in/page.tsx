import type { Metadata } from 'next';
import { SignInPage } from '@/components/pages/sign-in/SignInPage';
import { signInContent } from '@/components/pages/sign-in/content';

export const metadata: Metadata = {
  title: signInContent.meta.title,
  description: signInContent.meta.description,
};

export default function Page() {
  return <SignInPage />;
}
