export type Locale = 'zh' | 'en' | 'ja' | 'ko';

export const LOCALES: readonly Locale[] = ['zh', 'en', 'ja', 'ko'] as const;

export const LOCALE_COOKIE_NAME = 'byline_locale';
export const LOCALE_STORAGE_KEY = 'byline:locale:v1';

export interface LocaleMeta {
  id: Locale;
  label: string;
  nativeName: string;
  htmlLang: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  zh: {
    id: 'zh',
    label: '中文',
    nativeName: '简体中文',
    htmlLang: 'zh-CN',
  },
  en: {
    id: 'en',
    label: 'EN',
    nativeName: 'English',
    htmlLang: 'en',
  },
  ja: {
    id: 'ja',
    label: '日本語',
    nativeName: '日本語',
    htmlLang: 'ja',
  },
  ko: {
    id: 'ko',
    label: '한국어',
    nativeName: '한국어',
    htmlLang: 'ko',
  },
};

export function isLocale(value: string | null | undefined): value is Locale {
  return value === 'zh' || value === 'en' || value === 'ja' || value === 'ko';
}

export function resolveLocaleFromAcceptLanguage(
  headerValue: string | null | undefined
): Locale {
  if (!headerValue) return 'zh';

  const parts = headerValue
    .split(',')
    .map((part) => {
      const [rawLang, qPart] = part.trim().split(';');
      const qMatch = qPart?.match(/q=([0-9.]+)/);
      const q = qMatch ? Number.parseFloat(qMatch[1]) : 1;
      return {
        lang: rawLang.toLowerCase(),
        q: Number.isFinite(q) ? q : 0,
      };
    })
    .sort((a, b) => b.q - a.q);

  for (const { lang } of parts) {
    if (lang.startsWith('zh')) return 'zh';
    if (lang.startsWith('ja')) return 'ja';
    if (lang.startsWith('ko')) return 'ko';
    if (lang.startsWith('en')) return 'en';
  }

  return 'zh';
}
