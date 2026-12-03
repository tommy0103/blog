import Link from 'next/link';
import { SiteNav } from '@/components/SiteNav';
import { formatDisplayDate, getAllPosts } from '@/lib/content';
import { site } from '@/lib/site';

export default function HomePage() {
  const essays = getAllPosts('essays');
  const notes = getAllPosts('notes');

  return (
    <div className="min-h-screen">
      <SiteNav />

      <main className="max-w-[56rem] mx-auto px-6 sm:px-10 pt-14 pb-24">
        <header className="pb-12" style={{ borderBottom: '1px solid var(--s-rule)' }}>
          <h1 className="t-display m-0" style={{ color: 'var(--s-ink)' }}>
            {site.taglineLines.map((line, i) => (
              <span
                key={line}
                className="block"
                style={i === 1 ? { color: 'var(--s-muted)' } : undefined}
              >
                {line}
              </span>
            ))}
          </h1>
        </header>

        {/* Speed 1: Flagship Essays */}
        <section
          id="essays"
          className="pt-10 pb-12"
          style={{ borderBottom: '1px solid var(--s-rule)' }}
        >
          <div className="flex items-baseline justify-between mb-7 t-meta">
            <span style={{ color: 'var(--s-accent)' }}>Essays</span>
            <span style={{ color: 'var(--s-muted)' }}>长文，结构化论证与图示</span>
          </div>

          <div className="space-y-8">
            {essays.map((essay) => (
              <Link
                key={essay.slug}
                href={`/essays/${essay.slug}`}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-baseline group"
              >
                <span className="sm:col-span-2 t-meta tnum" style={{ color: 'var(--s-muted)' }}>
                  {formatDisplayDate(essay.date)}
                </span>
                <div className="sm:col-span-8">
                  <div
                    className="t-heading transition-opacity group-hover:opacity-70"
                    style={{ color: 'var(--s-ink)' }}
                  >
                    {essay.title}
                    {essay.titleSuffix ? (
                      <span style={{ color: 'var(--s-muted)' }}> {essay.titleSuffix}</span>
                    ) : null}
                  </div>
                  {essay.subtitle ? (
                    <p className="t-meta mt-2" style={{ color: 'var(--s-muted)' }}>
                      {essay.subtitle}
                    </p>
                  ) : null}
                </div>
                <span
                  className="hidden sm:block sm:col-span-2 text-right t-meta"
                  style={{ color: 'var(--s-accent)' }}
                >
                  阅读 →
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Speed 2: Casual Notes */}
        <section id="notes" className="pt-10">
          <div className="flex items-baseline justify-between mb-6 t-meta" style={{ color: 'var(--s-muted)' }}>
            <span>Notes</span>
          </div>

          <ul className="divide-y m-0 p-0 list-none" style={{ borderColor: 'var(--s-rule-soft)' }}>
            {notes.map((note) => (
              <li key={note.slug} className="py-4">
                <Link
                  href={`/notes/${note.slug}`}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline group"
                >
                  <span className="sm:col-span-2 t-meta tnum" style={{ color: 'var(--s-muted)' }}>
                    {formatDisplayDate(note.date)}
                  </span>
                  <span
                    className="sm:col-span-10 t-body transition-opacity group-hover:opacity-70"
                    style={{ color: 'var(--s-ink)' }}
                  >
                    {note.title}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
