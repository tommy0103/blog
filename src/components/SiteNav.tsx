import Link from 'next/link';
import { site } from '@/lib/site';
import { ThemeToggle } from './ThemeToggle';

interface SiteNavProps {
  wide?: boolean;
  align?: 'default' | 'essay' | 'wide';
}

const MAX_WIDTH_CLASS: Record<NonNullable<SiteNavProps['align']>, string> = {
  default: 'max-w-[56rem]',
  essay: 'max-w-[52rem]',
  wide: 'max-w-[66rem]',
};

export function SiteNav({ wide = false, align }: SiteNavProps) {
  const widthClass = MAX_WIDTH_CLASS[align ?? (wide ? 'wide' : 'default')];
  return (
    <nav
      className={`${widthClass} mx-auto px-6 sm:px-10 pt-8 pb-2 flex items-baseline justify-between`}
    >
      <Link
        href="/"
        className="t-body transition-opacity hover:opacity-70"
        style={{ color: 'var(--s-ink)' }}
      >
        {site.name}
      </Link>

      <div className="flex items-center gap-6 t-meta" style={{ color: 'var(--s-muted)' }}>
        <Link href="/#essays" className="transition-opacity hover:opacity-70">
          Essays
        </Link>
        <Link href="/#notes" className="transition-opacity hover:opacity-70">
          Notes
        </Link>
        <ThemeToggle />
      </div>
    </nav>
  );
}
