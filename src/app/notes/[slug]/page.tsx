import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CopyLinkButton } from '@/components/CopyLinkButton';
import { SiteNav } from '@/components/SiteNav';
import { formatDisplayDate, getAllPosts, getPostBySlug } from '@/lib/content';
import { renderMdx } from '@/lib/mdx';
import { site } from '@/lib/site';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllPosts('notes').map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug('notes', slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.subtitle ?? site.description,
  };
}

export default async function NotePage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPostBySlug('notes', slug);
  if (!post) notFound();

  const body = await renderMdx(post.content);

  return (
    <div className="min-h-screen">
      <SiteNav />

      <article className="max-w-[37rem] mx-auto px-6 sm:px-8 pt-14 pb-24">
        <header className="pb-10" style={{ borderBottom: '1px solid var(--s-rule)' }}>
          <div className="t-meta mb-3 flex items-baseline gap-3 tnum" style={{ color: 'var(--s-muted)' }}>
            <span>{formatDisplayDate(post.date)}</span>
            <span>Note</span>
          </div>
          <h1 className="t-heading m-0" style={{ color: 'var(--s-ink)' }}>
            {post.title}
          </h1>
        </header>

        <div className="essay-prose pt-10">{body}</div>

        <footer className="mt-20 pt-8" style={{ borderTop: '1px solid var(--s-rule)' }}>
          <div className="flex items-center justify-between t-meta" style={{ color: 'var(--s-muted)' }}>
            <Link href="/" className="transition-opacity hover:opacity-70">
              ← 返回目录
            </Link>
            <CopyLinkButton />
          </div>
        </footer>
      </article>
    </div>
  );
}
