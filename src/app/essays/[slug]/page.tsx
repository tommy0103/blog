import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CopyLinkButton } from '@/components/CopyLinkButton';
import { SiteNav } from '@/components/SiteNav';
import { StructuralHeroCanvas } from '@/components/essays/StructuralHeroCanvas';
import { BeyondRetrievalHeroCanvas } from '@/components/essays/BeyondRetrievalHeroCanvas';
import { BilingualSplitEssay } from '@/components/essays/BilingualSplitEssay';
import { EssayEdgeRail } from '@/components/essays/EssayEdgeRail';
import { formatDisplayDate, getAllPosts, getPostBySlug, getPostTranslation } from '@/lib/content';
import { renderMdx } from '@/lib/mdx';
import { site } from '@/lib/site';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllPosts('essays').map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug('essays', slug);
  if (!post) return {};

  const fullTitle = post.titleSuffix ? `${post.title} ${post.titleSuffix}` : post.title;
  return {
    title: fullTitle,
    description: post.subtitle ?? site.description,
    openGraph: {
      type: 'article',
      title: fullTitle,
      description: post.subtitle ?? site.description,
      url: `/essays/${slug}`,
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: post.subtitle ?? site.description,
    },
  };
}

export default async function EssayPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPostBySlug('essays', slug);
  if (!post) notFound();

  const enPost = getPostTranslation('essays', slug, 'en');
  const [body, enBody] = await Promise.all([
    renderMdx(post.content),
    enPost ? renderMdx(enPost.content) : Promise.resolve(null),
  ]);

  const isSplitHero = post.motif === 'beyond-retrieval';
  const hasOverlayMotif = post.motif === 'structural-untangling';

  const footer = (
    <footer className="mt-20 pt-8" style={{ borderTop: '1px solid var(--s-rule)' }}>
      <div
        className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 pb-7"
        style={{ borderBottom: '1px solid var(--s-rule-soft)' }}
      >
        <div>
          <div className="t-body" style={{ color: 'var(--s-ink)' }}>
            {site.author}
          </div>
          <p className="t-meta mt-1 max-w-md" style={{ color: 'var(--s-muted)' }}>
            {site.description}
          </p>
        </div>
        <CopyLinkButton />
      </div>

      <div className="pt-5 flex items-baseline justify-between t-meta" style={{ color: 'var(--s-muted)' }}>
        <Link href="/" className="transition-opacity hover:opacity-70">
          ← 全部文章与随手笔记
        </Link>
        <Link href="/rss.xml" className="transition-opacity hover:opacity-70">
          RSS
        </Link>
      </div>
    </footer>
  );

  if (isSplitHero && enPost && enBody) {
    return (
      <div className="min-h-screen overflow-x-clip">
        <SiteNav wide />
        <BilingualSplitEssay
          title={post.title}
          titleSuffix={post.titleSuffix}
          displayDate={formatDisplayDate(post.date)}
          zhSubtitle={post.subtitle}
          enSubtitle={enPost.subtitle}
          zhReadingMinutes={post.readingMinutes}
          enReadingMinutes={enPost.readingMinutes}
          zhBody={body}
          enBody={enBody}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-clip">
      <SiteNav wide />
      <EssayEdgeRail />

      {isSplitHero ? (
        /* Editorial 2-Column Hero: Monumental Title Left, Pure Physical Form Right */
        <header className="max-w-[66rem] mx-auto px-6 sm:px-10 pt-8 pb-12 sm:pt-12 sm:pb-16">
          <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-8 md:gap-6 md:min-h-[460px]">
            <div className="md:col-span-6">
              <h1 className="m-0">
                <span className="block t-display-monument" style={{ color: 'var(--s-ink)' }}>
                  {post.title}
                </span>
                {post.titleSuffix ? (
                  <span
                    className="block t-display-deck mt-4"
                    style={{ color: 'var(--s-muted)' }}
                  >
                    {post.titleSuffix}
                  </span>
                ) : null}
              </h1>

              {post.subtitle ? (
                <p className="t-body mt-6 max-w-[28rem]" style={{ color: 'var(--s-muted)' }}>
                  {post.subtitle}
                </p>
              ) : null}

              <div
                className="t-meta mt-7 italic tnum"
                style={{ color: 'var(--s-muted)' }}
              >
                {formatDisplayDate(post.date)}
              </div>
            </div>

            <div className="md:col-span-6 h-[290px] sm:h-[360px] md:h-[440px]">
              <BeyondRetrievalHeroCanvas />
            </div>
          </div>
        </header>
      ) : (
        /* Asymmetric Open Hero (for essays with overlay motif or plain text) */
        <header className="max-w-[66rem] mx-auto px-6 sm:px-10 pt-6 pb-10 sm:pb-16">
          <div
            className={
              hasOverlayMotif
                ? 'relative min-h-[340px] sm:min-h-[440px] flex flex-col justify-end'
                : 'relative pt-10 sm:pt-14'
            }
          >
            {hasOverlayMotif ? <StructuralHeroCanvas /> : null}

            <div
              className={`relative z-10 pointer-events-none ${
                hasOverlayMotif ? 'max-w-[32rem] pt-36 sm:pt-24' : 'max-w-[46rem]'
              }`}
            >
              <div className="t-meta mb-4 tnum" style={{ color: 'var(--s-accent)' }}>
                {formatDisplayDate(post.date)}
              </div>

              <h1 className="t-display m-0" style={{ color: 'var(--s-ink)' }}>
                {post.title}
                {post.titleSuffix ? (
                  <>
                    <br />
                    <span style={{ color: 'var(--s-muted)' }}>{post.titleSuffix}</span>
                  </>
                ) : null}
              </h1>

              {post.subtitle ? (
                <p
                  className={`t-body mt-5 ${hasOverlayMotif ? 'max-w-[29rem]' : 'max-w-[38rem]'}`}
                  style={{ color: 'var(--s-muted)' }}
                >
                  {post.subtitle}
                </p>
              ) : null}
            </div>
          </div>
        </header>
      )}

      {/* Centered Reading Column (distinct from wide Hero stage) */}
      <article className="max-w-[44rem] mx-auto px-6 sm:px-8 pb-24">
        <div
          className="pt-3 pb-10 flex items-center justify-between t-meta tnum"
          style={{ borderTop: '1px solid var(--s-rule)', color: 'var(--s-muted)' }}
        >
          <span>{post.readingMinutes ? `约 ${post.readingMinutes} 分钟阅读` : 'Essay'}</span>
          {hasOverlayMotif ? <span>文中结构图可切换对照</span> : null}
        </div>

        <div className="essay-prose">{body}</div>

        {footer}
      </article>
    </div>
  );
}
