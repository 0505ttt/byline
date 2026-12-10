'use client';

import { LOCALE_META, LOCALES, useLocale, type Locale } from '@/core/i18n';

interface LocaleSwitcherProps {
  isDark?: boolean;
  compact?: boolean;
  testIdPrefix?: string;
}

export function LocaleSwitcher({
  isDark = false,
  compact = false,
  testIdPrefix = 'locale-switch',
}: LocaleSwitcherProps) {
  const { locale, setLocale, t } = useLocale();

  return (
    <div
      role="group"
      aria-label={t.dock.localeAria}
      className="inline-flex items-center gap-0.5 shrink-0"
    >
      {LOCALES.map((loc: Locale) => {
        const selected = loc === locale;
        return (
          <button
            key={loc}
            type="button"
            data-testid={`${testIdPrefix}-${loc}`}
            aria-pressed={selected}
            onClick={() => setLocale(loc)}
            className={`${
              compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1 text-[11px]'
            } rounded-full byline-mono transition-colors cursor-pointer whitespace-nowrap`}
            style={
              selected
                ? {
                    backgroundColor: isDark
                      ? 'rgba(255, 255, 255, 0.16)'
                      : 'rgba(23, 22, 20, 0.10)',
                    color: isDark ? '#FAFAFA' : '#171614',
                    fontWeight: 600,
                  }
                : {
                    color: isDark ? '#A1A1AA' : '#737373',
                  }
            }
          >
            {LOCALE_META[loc].label}
          </button>
        );
      })}
    </div>
  );
}
