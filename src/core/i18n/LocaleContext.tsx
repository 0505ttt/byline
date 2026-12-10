'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { getDictionary, type UiDictionary } from './dictionaries';
import {
  isLocale,
  LOCALE_COOKIE_NAME,
  LOCALE_META,
  LOCALE_STORAGE_KEY,
  type Locale,
} from './types';

interface LocaleContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: UiDictionary;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

function writeLocalePersistence(next: Locale) {
  if (typeof document !== 'undefined') {
    document.cookie = `${LOCALE_COOKIE_NAME}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    document.documentElement.lang = LOCALE_META[next].htmlLang;
    document.documentElement.setAttribute('data-byline-locale', next);
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage quota errors
    }
  }
}

export function LocaleProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  // Sync persisted localStorage preference post-hydration only if cookie wasn't explicitly set yet
  useEffect(() => {
    const cookieMatch = document.cookie
      .split('; ')
      .find((row) => row.startsWith(`${LOCALE_COOKIE_NAME}=`));
    const cookieVal = cookieMatch?.split('=')[1];

    if (isLocale(cookieVal)) {
      writeLocalePersistence(cookieVal);
      if (cookieVal !== locale) {
        setLocaleState(cookieVal);
      }
      return;
    }

    try {
      const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isLocale(stored) && stored !== locale) {
        setLocaleState(stored);
        writeLocalePersistence(stored);
        return;
      }
    } catch {
      // Ignore storage read errors
    }

    writeLocalePersistence(locale);
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    writeLocalePersistence(next);
  }, []);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale,
      t: getDictionary(locale),
    }),
    [locale, setLocale]
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useLocale must be used within a LocaleProvider');
  }
  return ctx;
}
