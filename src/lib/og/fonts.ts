import fs from 'node:fs/promises';
import path from 'node:path';

export interface OgFontDefinition {
  name: string;
  data: ArrayBuffer;
  weight: 400 | 500 | 700;
  style: 'normal';
}

interface CachedLatinFonts {
  serifBold: ArrayBuffer;
  sansBold: ArrayBuffer;
  sansRegular: ArrayBuffer;
  monoMedium: ArrayBuffer;
}

let latinFontsPromise: Promise<CachedLatinFonts> | null = null;
let cjkFontPromise: Promise<ArrayBuffer> | null = null;

function getBundledFontsDir(): string {
  return path.join(process.cwd(), 'src', 'assets', 'fonts');
}

async function readFontAsArrayBuffer(filename: string): Promise<ArrayBuffer> {
  const fullPath = path.join(getBundledFontsDir(), filename);
  const buf = await fs.readFile(fullPath);
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
}

async function loadLatinFonts(): Promise<CachedLatinFonts> {
  if (!latinFontsPromise) {
    latinFontsPromise = (async () => {
      const [serifBold, sansBold, sansRegular, monoMedium] = await Promise.all([
        readFontAsArrayBuffer('LibreBaskerville-Bold.woff'),
        readFontAsArrayBuffer('Inter-Bold.woff'),
        readFontAsArrayBuffer('Inter-Regular.woff'),
        readFontAsArrayBuffer('IBMPlexMono-Medium.woff'),
      ]);
      return { serifBold, sansBold, sansRegular, monoMedium };
    })();
  }
  return latinFontsPromise;
}

async function loadCjkFont(): Promise<ArrayBuffer> {
  if (!cjkFontPromise) {
    cjkFontPromise = readFontAsArrayBuffer('NotoSansCJK-Regular.otf');
  }
  return cjkFontPromise;
}

export function needsCjkFont(text: string): boolean {
  // Detect Han, Hiragana, Katakana, Hangul, or CJK punctuation outside basic Latin
  return /[^\u0000-\u024F\u2000-\u206F]/u.test(text);
}

export async function getOgFontsForText(
  text: string
): Promise<OgFontDefinition[]> {
  const latin = await loadLatinFonts();
  const fonts: OgFontDefinition[] = [
    {
      name: 'BylineSerif',
      data: latin.serifBold,
      weight: 700,
      style: 'normal',
    },
    {
      name: 'BylineSans',
      data: latin.sansBold,
      weight: 700,
      style: 'normal',
    },
    {
      name: 'BylineSans',
      data: latin.sansRegular,
      weight: 400,
      style: 'normal',
    },
    {
      name: 'BylineMono',
      data: latin.monoMedium,
      weight: 500,
      style: 'normal',
    },
  ];

  if (needsCjkFont(text)) {
    const cjkData = await loadCjkFont();
    // Register Pan-CJK for both 400 and 700 so Satori matches headlines & subtitles cleanly
    fonts.push(
      {
        name: 'BylineCJK',
        data: cjkData,
        weight: 400,
        style: 'normal',
      },
      {
        name: 'BylineCJK',
        data: cjkData,
        weight: 700,
        style: 'normal',
      }
    );
  }

  return fonts;
}
