import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { parseStoryDsl } from '@/core/dsl';
import { LOCALE_META } from '@/core/i18n';
import { getBylineBaseUrl } from '@/lib/config';
import { storyRepository } from '@/lib/db/storyRepository';
import { PublicStoryView } from '@/components/chrome/PublicStoryView';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const story = await storyRepository.getStoryBySlug(slug);
  if (!story) {
    return {
      title: 'Story Not Found — Byline',
    };
  }

  const reqHeaders = await headers();
  const baseUrl = getBylineBaseUrl(reqHeaders);
  const storyUrl = `${baseUrl}/s/${story.slug}`;
  const ogUrl = `${baseUrl}/api/og/${story.slug}`;
  const fullTitle = `${story.title} — Byline`;
  const description =
    story.subtitle || 'Published on Byline — Give your work a stage, not a doc.';

  return {
    title: fullTitle,
    description,
    alternates: {
      canonical: storyUrl,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: storyUrl,
      siteName: 'Byline',
      type: 'article',
      locale: LOCALE_META[story.locale].htmlLang,
      images: [
        {
          url: ogUrl,
          width: 1200,
          height: 630,
          alt: story.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [ogUrl],
    },
  };
}

export default async function PublicStoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const story = await storyRepository.getStoryBySlug(slug);
  if (!story) {
    notFound();
  }

  const doc = parseStoryDsl(story.contentDsl);

  return (
    <PublicStoryView
      slug={story.slug}
      document={doc}
      theme={story.theme}
      locale={story.locale}
      authorName={story.authorName}
    />
  );
}
