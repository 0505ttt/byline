import type { ThemeId } from '@/core/dsl';
import type { Locale } from '@/core/i18n';

export interface ThemeTokens {
  id: ThemeId;
  name: string;
  zhName: string;
  tagline: string;
  mode: 'light' | 'dark';
  wordmarkVariant: 'serif' | 'sans';
  fonts: {
    display: string;
    body: string;
    mono: string;
  };
  typography: {
    displayTracking: string;
    displayLineHeight: string;
    displayWeight: string;
    bodyLineHeight: string;
  };
  colors: {
    canvas: string;
    surface: string;
    elevated: string;
    fgPrimary: string;
    fgSecondary: string;
    fgMuted: string;
    accent: string;
    accentSubtle: string;
    accentOn: string;
    border: string;
    borderStrong: string;
  };
  atmosphere?: {
    textureUrl: string;
    opacity: number;
    mode: 'tile' | 'cover-top';
    blendMode?: 'normal' | 'multiply' | 'screen';
  };
  motion: {
    easeCss: string;
    easeTuple: [number, number, number, number];
  };
  radius: {
    frame: string;
    card: string;
  };
}

export const THEME_TOKENS: Record<ThemeId, ThemeTokens> = {
  editorial: {
    id: 'editorial',
    name: 'Editorial',
    zhName: '社论纸感',
    tagline: '暖纸深墨 · 高对比衬线',
    mode: 'light',
    wordmarkVariant: 'serif',
    fonts: {
      display:
        '"Iowan Old Style", "Palatino Linotype", Palatino, Charter, Georgia, "Songti SC", "STSong", "Noto Serif CJK SC", serif',
      body: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", system-ui, sans-serif',
      mono: '"SF Mono", ui-monospace, Menlo, Consolas, monospace',
    },
    typography: {
      displayTracking: '-0.025em',
      displayLineHeight: '1.14',
      displayWeight: '600',
      bodyLineHeight: '1.82',
    },
    colors: {
      canvas: '#FBF9F5',
      surface: '#F3EFE6',
      elevated: '#EAE4D7',
      fgPrimary: '#171614',
      fgSecondary: '#57534E',
      fgMuted: '#8A847C',
      accent: '#B83A2D',
      accentSubtle: '#9A6B32',
      accentOn: '#FBF9F5',
      border: 'rgba(23, 22, 20, 0.12)',
      borderStrong: 'rgba(23, 22, 20, 0.28)',
    },
    atmosphere: {
      textureUrl: '/demo/textures/editorial-paper.webp',
      opacity: 0.22,
      mode: 'tile',
      blendMode: 'multiply',
    },
    motion: {
      easeCss: 'cubic-bezier(0.22, 1, 0.36, 1)',
      easeTuple: [0.22, 1, 0.36, 1],
    },
    radius: {
      frame: '2px',
      card: '2px',
    },
  },
  keynote: {
    id: 'keynote',
    name: 'Keynote',
    zhName: '发布会质感',
    tagline: '纯黑微光 · 光学聚焦',
    mode: 'dark',
    wordmarkVariant: 'sans',
    fonts: {
      display:
        '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Helvetica Neue", "PingFang SC", "Microsoft YaHei UI", sans-serif',
      body: '"SF Pro Text", -apple-system, BlinkMacSystemFont, "Helvetica Neue", "PingFang SC", "Microsoft YaHei UI", sans-serif',
      mono: '"SF Mono", ui-monospace, Menlo, Consolas, monospace',
    },
    typography: {
      displayTracking: '-0.038em',
      displayLineHeight: '1.06',
      displayWeight: '700',
      bodyLineHeight: '1.75',
    },
    colors: {
      canvas: '#09090B',
      surface: '#121215',
      elevated: '#1A1A1F',
      fgPrimary: '#FAFAFA',
      fgSecondary: '#A1A1AA',
      fgMuted: '#71717A',
      accent: '#E5A93C',
      accentSubtle: '#F5F5F7',
      accentOn: '#09090B',
      border: 'rgba(255, 255, 255, 0.11)',
      borderStrong: 'rgba(255, 255, 255, 0.24)',
    },
    atmosphere: {
      textureUrl: '/demo/textures/keynote-glow.webp',
      opacity: 0.24,
      mode: 'cover-top',
      blendMode: 'screen',
    },
    motion: {
      easeCss: 'cubic-bezier(0.16, 1, 0.3, 1)',
      easeTuple: [0.16, 1, 0.3, 1],
    },
    radius: {
      frame: '10px',
      card: '10px',
    },
  },
  swiss: {
    id: 'swiss',
    name: 'Swiss',
    zhName: '瑞士网格',
    tagline: '纯白 1px 显式网格 · 国际橙',
    mode: 'light',
    wordmarkVariant: 'sans',
    fonts: {
      display:
        '"Helvetica Neue", Helvetica, "Arial Nova", -apple-system, "PingFang SC", "Noto Sans CJK SC", sans-serif',
      body: '"Helvetica Neue", -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei UI", sans-serif',
      mono: 'ui-monospace, "SF Mono", Menlo, Monaco, Consolas, monospace',
    },
    typography: {
      displayTracking: '-0.032em',
      displayLineHeight: '1.08',
      displayWeight: '700',
      bodyLineHeight: '1.74',
    },
    colors: {
      canvas: '#FFFFFF',
      surface: '#F7F7F5',
      elevated: '#EFEFEC',
      fgPrimary: '#0A0A0A',
      fgSecondary: '#404040',
      fgMuted: '#737373',
      accent: '#FF3B00',
      accentSubtle: '#0047FF',
      accentOn: '#FFFFFF',
      border: '#E5E5E5',
      borderStrong: '#0A0A0A',
    },
    motion: {
      easeCss: 'cubic-bezier(0.2, 0, 0, 1)',
      easeTuple: [0.2, 0, 0, 1],
    },
    radius: {
      frame: '0px',
      card: '0px',
    },
  },
  gallery: {
    id: 'gallery',
    name: 'Gallery',
    zhName: '画廊策展',
    tagline: '柔灰墙面 · 呼吸留白',
    mode: 'light',
    wordmarkVariant: 'serif',
    fonts: {
      display:
        'Optima, Baskerville, Didot, Georgia, "Songti SC", "STSong", "Noto Serif CJK SC", serif',
      body: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Hiragino Sans GB", sans-serif',
      mono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
    },
    typography: {
      displayTracking: '-0.012em',
      displayLineHeight: '1.18',
      displayWeight: '500',
      bodyLineHeight: '1.86',
    },
    colors: {
      canvas: '#F4F4F2',
      surface: '#ECECE8',
      elevated: '#E4E4DF',
      fgPrimary: '#1C1C1A',
      fgSecondary: '#5C5C57',
      fgMuted: '#8C8C85',
      accent: '#2E3A34',
      accentSubtle: '#5F6F65',
      accentOn: '#F4F4F2',
      border: 'rgba(28, 28, 26, 0.09)',
      borderStrong: 'rgba(28, 28, 26, 0.24)',
    },
    atmosphere: {
      textureUrl: '/demo/textures/gallery-plaster.webp',
      opacity: 0.2,
      mode: 'cover-top',
      blendMode: 'multiply',
    },
    motion: {
      easeCss: 'cubic-bezier(0.25, 1, 0.5, 1)',
      easeTuple: [0.25, 1, 0.5, 1],
    },
    radius: {
      frame: '4px',
      card: '4px',
    },
  },
};

export const THEME_LIST: ThemeTokens[] = [
  THEME_TOKENS.editorial,
  THEME_TOKENS.swiss,
  THEME_TOKENS.keynote,
  THEME_TOKENS.gallery,
];

export function getThemeTokens(id: ThemeId): ThemeTokens {
  return THEME_TOKENS[id] ?? THEME_TOKENS.editorial;
}

export function getLocalizedThemeFonts(
  themeId: ThemeId,
  locale: Locale = 'zh'
): { display: string; body: string; mono: string } {
  const base = getThemeTokens(themeId);
  const isSerifDisplay = themeId === 'editorial' || themeId === 'gallery';

  if (locale === 'ja') {
    return {
      display: isSerifDisplay
        ? '"Iowan Old Style", "Palatino Linotype", Georgia, "Hiragino Mincho ProN", "Yu Mincho", "YuMincho", "Noto Serif CJK JP", serif'
        : '"SF Pro Display", "Helvetica Neue", "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans CJK JP", sans-serif',
      body: '"SF Pro Text", -apple-system, "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans CJK JP", sans-serif',
      mono: base.fonts.mono,
    };
  }

  if (locale === 'ko') {
    return {
      display: isSerifDisplay
        ? '"Iowan Old Style", "Palatino Linotype", Georgia, "AppleMyungjo", "Nanum Myeongjo", "Batang", "Noto Serif CJK KR", serif'
        : '"SF Pro Display", "Helvetica Neue", "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans CJK KR", sans-serif',
      body: '"SF Pro Text", -apple-system, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans CJK KR", sans-serif',
      mono: base.fonts.mono,
    };
  }

  return base.fonts;
}
