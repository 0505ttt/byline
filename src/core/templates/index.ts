import type { ThemeId } from '@/core/dsl';
import { getDictionary, type Locale } from '@/core/i18n';
import { BLANK_STARTER_DSL_BY_LOCALE } from './blankStarter';
import { BUILD_IN_PUBLIC_DSL_BY_LOCALE } from './buildInPublic';
import { INTERACTION_PORTFOLIO_DSL_BY_LOCALE } from './interactionPortfolio';
import { THREE_SECOND_HOOK_DSL_BY_LOCALE } from './threeSecondHook';

export interface ShowcaseTemplate {
  id: string;
  shortLabel: string;
  category: string;
  defaultTheme: ThemeId;
  dsl: string;
}

const SHOWCASE_META: Array<{
  id: string;
  category: string;
  defaultTheme: ThemeId;
  byLocale: Record<Locale, string>;
}> = [
  {
    id: 'build-in-public',
    category: 'Build in Public',
    defaultTheme: 'swiss',
    byLocale: BUILD_IN_PUBLIC_DSL_BY_LOCALE,
  },
  {
    id: 'interaction-portfolio',
    category: 'Portfolio',
    defaultTheme: 'gallery',
    byLocale: INTERACTION_PORTFOLIO_DSL_BY_LOCALE,
  },
  {
    id: 'three-second-hook',
    category: 'Keynote Essay',
    defaultTheme: 'keynote',
    byLocale: THREE_SECOND_HOOK_DSL_BY_LOCALE,
  },
];

export function getLocalizedShowcaseTemplates(locale: Locale): ShowcaseTemplate[] {
  const dict = getDictionary(locale);
  return SHOWCASE_META.map((item) => ({
    id: item.id,
    shortLabel: dict.dock.storyLabels[item.id] ?? item.id,
    category: item.category,
    defaultTheme: item.defaultTheme,
    dsl: item.byLocale[locale] ?? item.byLocale.zh,
  }));
}

export function getShowcaseTemplateById(
  id: string | null | undefined,
  locale: Locale = 'zh'
): ShowcaseTemplate {
  const list = getLocalizedShowcaseTemplates(locale);
  return list.find((t) => t.id === id) ?? list[0];
}

export function getBlankTemplateDsl(locale: Locale = 'zh'): string {
  return BLANK_STARTER_DSL_BY_LOCALE[locale] ?? BLANK_STARTER_DSL_BY_LOCALE.zh;
}

export const SHOWCASE_TEMPLATES = getLocalizedShowcaseTemplates('zh');
export const BLANK_TEMPLATE_DSL = getBlankTemplateDsl('zh');
