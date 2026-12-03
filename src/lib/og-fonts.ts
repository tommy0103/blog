import fs from 'node:fs';
import path from 'node:path';

/**
 * Loads TTF fonts for Satori (`next/og`):
 * - Newsreader (300 & 400) is bundled locally in `src/assets/fonts/` so builds
 *   never fail on offline / sandbox / Vercel build machines.
 * - Noto Serif SC CJK subset is fetched on a best-effort basis only when CJK
 *   characters are present in the card text.
 */

const TTF_USER_AGENT =
  'Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1';

export interface OgFontEntry {
  name: string;
  data: ArrayBuffer;
  weight: 300 | 400;
  style: 'normal';
}

function readLocalFont(fileName: string): ArrayBuffer | null {
  try {
    const filePath = path.join(process.cwd(), 'src', 'assets', 'fonts', fileName);
    const buf = fs.readFileSync(filePath);
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  } catch {
    return null;
  }
}

async function fetchGoogleFontTtf(
  family: string,
  weight: 300 | 400,
  text: string
): Promise<ArrayBuffer | null> {
  const uniqueChars = Array.from(new Set(text)).join('');
  if (!uniqueChars) return null;

  const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(
    family
  )}:wght@${weight}&text=${encodeURIComponent(uniqueChars)}`;

  const cssRes = await fetch(url, {
    headers: { 'User-Agent': TTF_USER_AGENT },
    signal: AbortSignal.timeout(6000),
  });
  if (!cssRes.ok) return null;

  const css = await cssRes.text();
  const match = css.match(/src:\s*url\(([^)]+)\)\s*format\(['"](?:truetype|opentype)['"]\)/)
    ?? css.match(/src:\s*url\((https:\/\/fonts\.gstatic\.com\/[^)]+\.(?:ttf|otf))\)/);
  const fontUrl = match?.[1]?.replace(/^['"]|['"]$/g, '');
  if (!fontUrl) return null;

  const fontRes = await fetch(fontUrl, {
    signal: AbortSignal.timeout(6000),
  });
  if (!fontRes.ok) return null;
  return fontRes.arrayBuffer();
}

export async function loadOgFonts(text: string): Promise<OgFontEntry[]> {
  const cjkChars = (text.match(/[^\u0020-\u007E]/g) ?? []).join('');
  const fonts: OgFontEntry[] = [];

  const localNr300 = readLocalFont('Newsreader-Light.ttf');
  const localNr400 = readLocalFont('Newsreader-Regular.ttf');

  if (localNr300) {
    fonts.push({ name: 'Newsreader', data: localNr300, weight: 300, style: 'normal' });
  }
  if (localNr400) {
    fonts.push({ name: 'Newsreader', data: localNr400, weight: 400, style: 'normal' });
  }

  if (cjkChars) {
    try {
      const noto400 = await fetchGoogleFontTtf('Noto Serif SC', 400, cjkChars);
      if (noto400) {
        fonts.push({ name: 'Noto Serif SC', data: noto400, weight: 400, style: 'normal' });
      }
    } catch {
      // Graceful fallback if Google Fonts is unreachable in CI/sandbox
    }
  }

  return fonts;
}
