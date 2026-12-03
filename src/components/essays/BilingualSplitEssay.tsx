'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { CopyLinkButton } from '@/components/CopyLinkButton';
import { site } from '@/lib/site';
import { BeyondRetrievalHeroCanvas } from './BeyondRetrievalHeroCanvas';
import { EssayEdgeRail } from './EssayEdgeRail';

type Lang = 'zh' | 'en';

interface BilingualSplitEssayProps {
  title: string;
  titleSuffix?: string;
  displayDate: string;
  zhSubtitle?: string;
  enSubtitle?: string;
  zhReadingMinutes?: number;
  enReadingMinutes?: number;
  zhBody: ReactNode;
  enBody: ReactNode;
}

/**
 * Renders a bilingual split-hero essay with instant, URL-shareable (`?lang=en`)
 * Chinese / English switching across the subtitle, reading-time bar, prose body,
 * edge section rail, and footer controls.
 */
export function BilingualSplitEssay({
  title,
  titleSuffix,
  displayDate,
  zhSubtitle,
  enSubtitle,
  zhReadingMinutes,
  enReadingMinutes,
  zhBody,
  enBody,
}: BilingualSplitEssayProps) {
  const [lang, setLang] = useState<Lang>('zh');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('lang') === 'en') {
      setLang('en');
    }
  }, []);

  function switchLang(next: Lang) {
    setLang(next);
    const url = new URL(window.location.href);
    if (next === 'en') {
      url.searchParams.set('lang', 'en');
    } else {
      url.searchParams.delete('lang');
    }
    window.history.replaceState({}, '', url.toString());
  }

  const isEn = lang === 'en';
  const activeSubtitle = isEn ? (enSubtitle ?? zhSubtitle) : zhSubtitle;
  const activeMinutes = isEn ? (enReadingMinutes ?? zhReadingMinutes) : zhReadingMinutes;

  return (
    <>
      <EssayEdgeRail refreshKey={lang} />

      {/* Editorial 2-Column Hero: Monumental Title Left, Pure Physical Form Right */}
      <header className="max-w-[66rem] mx-auto px-6 sm:px-10 pt-8 pb-12 sm:pt-12 sm:pb-16">
        <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-8 md:gap-6 md:min-h-[460px]">
          <div className="md:col-span-6">
            <h1 className="m-0">
              <span className="block t-display-monument" style={{ color: 'var(--s-ink)' }}>
                {title}
              </span>
              {titleSuffix ? (
                <span className="block t-display-deck mt-4" style={{ color: 'var(--s-muted)' }}>
                  {titleSuffix}
                </span>
              ) : null}
            </h1>

            {activeSubtitle ? (
              <p className="t-body mt-6 max-w-[29rem]" style={{ color: 'var(--s-muted)' }}>
                {activeSubtitle}
              </p>
            ) : null}

            <div className="t-meta mt-7 italic tnum" style={{ color: 'var(--s-muted)' }}>
              {displayDate}
            </div>
          </div>

          <div className="md:col-span-6 h-[290px] sm:h-[360px] md:h-[440px]">
            <BeyondRetrievalHeroCanvas />
          </div>
        </div>
      </header>

      {/* Centered Reading Column */}
      <article
        lang={isEn ? 'en' : 'zh-CN'}
        className="max-w-[44rem] mx-auto px-6 sm:px-8 pb-24"
      >
        <div
          className="pt-3 pb-10 flex items-center justify-between gap-4 t-meta tnum"
          style={{ borderTop: '1px solid var(--s-rule)', color: 'var(--s-muted)' }}
        >
          <span>
            {activeMinutes
              ? isEn
                ? `${activeMinutes} min read`
                : `约 ${activeMinutes} 分钟阅读`
              : 'Essay'}
          </span>

          <div
            className="flex items-baseline gap-4"
            role="tablist"
            aria-label="Language / 语言切换"
          >
            <button
              type="button"
              role="tab"
              aria-selected={lang === 'zh'}
              onClick={() => switchLang('zh')}
              className="pb-0.5 cursor-pointer transition-colors"
              style={{
                color: lang === 'zh' ? 'var(--s-ink)' : 'var(--s-muted)',
                borderBottom:
                  lang === 'zh'
                    ? '1.5px solid var(--s-accent)'
                    : '1.5px solid transparent',
              }}
            >
              中文
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={lang === 'en'}
              onClick={() => switchLang('en')}
              className="pb-0.5 cursor-pointer transition-colors"
              style={{
                color: lang === 'en' ? 'var(--s-ink)' : 'var(--s-muted)',
                borderBottom:
                  lang === 'en'
                    ? '1.5px solid var(--s-accent)'
                    : '1.5px solid transparent',
              }}
            >
              English
            </button>
          </div>
        </div>

        <div className="essay-prose">{isEn ? enBody : zhBody}</div>

        {/* Localized Quiet Social-Landing Footer */}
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
                {isEn ? site.descriptionEn : site.description}
              </p>
            </div>
            <CopyLinkButton lang={lang} />
          </div>

          <div
            className="pt-5 flex items-baseline justify-between t-meta"
            style={{ color: 'var(--s-muted)' }}
          >
            <Link href="/" className="transition-opacity hover:opacity-70">
              {isEn ? '← All essays & notes' : '← 全部文章与随手笔记'}
            </Link>
            <Link href="/rss.xml" className="transition-opacity hover:opacity-70">
              RSS
            </Link>
          </div>
        </footer>
      </article>
    </>
  );
}
