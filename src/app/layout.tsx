import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import {
  isLocale,
  LOCALE_COOKIE_NAME,
  LOCALE_META,
  LocaleProvider,
  resolveLocaleFromAcceptLanguage,
  type Locale,
} from '@/core/i18n';
import { getBylineBaseUrl } from '@/lib/config';
import './globals.css';

export async function generateMetadata(): Promise<Metadata> {
  const headerStore = await headers();
  const baseUrl = getBylineBaseUrl(headerStore);
  const homeOgUrl = `${baseUrl}/api/og/home`;

  return {
    metadataBase: new URL(baseUrl),
    title: 'Byline — Give your work a stage, not a doc.',
    description:
      'Byline 是一款互动杂志级网页故事与展示页引擎：用轻量叙事文档语法，在 3 分钟内打造《纽约时报》互动报道与发布会水准的滚动长页。',
    openGraph: {
      title: 'Byline — Give your work a stage, not a doc.',
      description:
        'Give your work a stage, not a doc. Turn plain text into magazine-grade interactive web stories. No login required.',
      url: baseUrl,
      siteName: 'Byline',
      type: 'website',
      images: [
        {
          url: homeOgUrl,
          width: 1200,
          height: 630,
          type: 'image/png',
          alt: 'Byline — Give your work a stage, not a doc.',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Byline — Give your work a stage, not a doc.',
      description:
        'Turn plain text into magazine-grade interactive web stories. No login required.',
      images: [homeOgUrl],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const cookieVal = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  const initialLocale: Locale = isLocale(cookieVal)
    ? cookieVal
    : resolveLocaleFromAcceptLanguage(headerStore.get('accept-language'));

  return (
    <html
      lang={LOCALE_META[initialLocale].htmlLang}
      data-byline-locale={initialLocale}
    >
      <body>
        <LocaleProvider initialLocale={initialLocale}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
