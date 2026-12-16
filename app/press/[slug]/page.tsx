import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PressDetailPage } from '@/components/pages/press/PressDetailPage';
import { getRelease, visibleReleases } from '@/components/pages/press/content';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return visibleReleases().map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const release = getRelease(slug);
  if (!release) return {};
  return {
    title: `${release.metaTitle} | CognitiveBotics`,
    description: release.metaDescription,
    alternates: { canonical: `/press/${release.slug}` },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const release = getRelease(slug);
  if (!release) notFound();
  return <PressDetailPage release={release} />;
}
