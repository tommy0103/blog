/**
 * Loads exact TTF font subsets from Google Fonts for Satori (`next/og`),
 * so OG images strictly use the same Newsreader + Noto Serif SC pairing as the site.
 */

const TTF_USER_AGENT =
  'Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1';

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
  });
  if (!cssRes.ok) return null;

  const css = await cssRes.text();
  const match = css.match(/src:\s*url\(([^)]+)\)\s*format\(['"](?:truetype|opentype)['"]\)/);
  const fontUrl = match?.[1]?.replace(/^['"]|['"]$/g, '');
  if (!fontUrl) return null;

  const fontRes = await fetch(fontUrl);
  if (!fontRes.ok) return null;
  return fontRes.arrayBuffer();
}

export interface OgFontEntry {
  name: string;
  data: ArrayBuffer;
  weight: 300 | 400;
  style: 'normal';
}

export async function loadOgFonts(text: string): Promise<OgFontEntry[]> {
  const latinChars = (text.match(/[\u0020-\u007E]/g) ?? []).join('');
  const cjkChars = (text.match(/[^\u0020-\u007E]/g) ?? []).join('');

  const fonts: OgFontEntry[] = [];

  try {
    const [nr300, nr400, noto400] = await Promise.all([
      latinChars ? fetchGoogleFontTtf('Newsreader', 300, latinChars) : Promise.resolve(null),
      latinChars ? fetchGoogleFontTtf('Newsreader', 400, latinChars) : Promise.resolve(null),
      cjkChars ? fetchGoogleFontTtf('Noto Serif SC', 400, cjkChars) : Promise.resolve(null),
    ]);

    if (nr300) {
      fonts.push({ name: 'Newsreader', data: nr300, weight: 300, style: 'normal' });
    }
    if (nr400) {
      fonts.push({ name: 'Newsreader', data: nr400, weight: 400, style: 'normal' });
    }
    if (noto400) {
      fonts.push({ name: 'Noto Serif SC', data: noto400, weight: 400, style: 'normal' });
    }
  } catch {
    // Graceful fallback if offline
  }

  return fonts;
}
