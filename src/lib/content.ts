import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

export type ContentKind = 'essays' | 'notes';

export interface PostMeta {
  slug: string;
  kind: ContentKind;
  title: string;
  titleSuffix?: string;
  subtitle?: string;
  date: string; // YYYY.MM or YYYY-MM-DD
  readingMinutes?: number;
  motif?: 'structural-untangling' | 'beyond-retrieval' | 'none';
  draft?: boolean;
}

export interface Post extends PostMeta {
  content: string;
}

const CONTENT_ROOT = path.join(process.cwd(), 'content');

function readDirectory(kind: ContentKind): string[] {
  const dir = path.join(CONTENT_ROOT, kind);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter(
      (f) =>
        (f.endsWith('.mdx') || f.endsWith('.md')) &&
        !f.endsWith('.en.mdx') &&
        !f.endsWith('.en.md')
    );
}

function parsePostFile(kind: ContentKind, slug: string, filePath: string): Post {
  const raw = fs.readFileSync(filePath, 'utf8');
  const { data, content } = matter(raw);

  return {
    slug,
    kind,
    title: String(data.title ?? slug),
    titleSuffix: data.titleSuffix ? String(data.titleSuffix) : undefined,
    subtitle: data.subtitle ? String(data.subtitle) : undefined,
    date: String(data.date ?? ''),
    readingMinutes: typeof data.readingMinutes === 'number' ? data.readingMinutes : undefined,
    motif:
      data.motif === 'structural-untangling' || data.motif === 'beyond-retrieval'
        ? data.motif
        : 'none',
    draft: Boolean(data.draft),
    content,
  };
}

export function getPostBySlug(kind: ContentKind, slug: string): Post | null {
  const dir = path.join(CONTENT_ROOT, kind);
  const candidates = [`${slug}.mdx`, `${slug}.md`];
  const fileName = candidates.find((c) => fs.existsSync(path.join(dir, c)));
  if (!fileName) return null;

  return parsePostFile(kind, slug, path.join(dir, fileName));
}

export function getPostTranslation(
  kind: ContentKind,
  slug: string,
  lang: 'en'
): Post | null {
  const dir = path.join(CONTENT_ROOT, kind);
  const candidates = [`${slug}.${lang}.mdx`, `${slug}.${lang}.md`];
  const fileName = candidates.find((c) => fs.existsSync(path.join(dir, c)));
  if (!fileName) return null;

  return parsePostFile(kind, slug, path.join(dir, fileName));
}

export function getAllPosts(kind: ContentKind): PostMeta[] {
  const files = readDirectory(kind);
  const posts: PostMeta[] = [];

  for (const file of files) {
    const slug = file.replace(/\.(mdx|md)$/, '');
    const post = getPostBySlug(kind, slug);
    if (post && !post.draft) {
      const { content: _content, ...meta } = post;
      posts.push(meta);
    }
  }

  return posts.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function formatDisplayDate(dateStr: string): string {
  const m = dateStr.match(/^(\d{4})[-.](\d{2})/);
  if (m) return `${m[1]}.${m[2]}`;
  return dateStr;
}
