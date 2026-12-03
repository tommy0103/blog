'use client';

import { useEffect, useState } from 'react';

interface SectionItem {
  id: string;
  index: string;
  title: string;
}

interface EssayEdgeRailProps {
  /** Changes when the rendered prose swaps (e.g., bilingual toggle) to re-index headings. */
  refreshKey?: string;
}

/**
 * Quiet minimal right-edge section indicator rail for long essays (xl+ viewports).
 * Renders only hairline horizontal ticks at rest; hovering or focusing reveals
 * each section's index and title for effortless jumping without visual noise.
 */
export function EssayEdgeRail({ refreshKey = 'default' }: EssayEdgeRailProps) {
  const [sections, setSections] = useState<SectionItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    const collect = () => {
      const nodes = Array.from(
        document.querySelectorAll<HTMLHeadingElement>('article h2[id]')
      );
      const list: SectionItem[] = nodes.map((el, i) => {
        const idx = el.getAttribute('data-section-index') ?? String(i + 1).padStart(2, '0');
        const titleEl = el.querySelector('[data-section-title]');
        const title = (titleEl?.textContent ?? el.textContent ?? '').trim();
        return { id: el.id, index: idx, title };
      });
      setSections(list);
      if (list.length > 0) {
        setActiveId((prev) => (list.some((s) => s.id === prev) ? prev : list[0].id));
      }
    };

    collect();

    const onScroll = () => {
      const nodes = Array.from(
        document.querySelectorAll<HTMLHeadingElement>('article h2[id]')
      );
      if (!nodes.length) return;
      const threshold = window.innerHeight * 0.34;
      let current = nodes[0].id;
      for (const el of nodes) {
        if (el.getBoundingClientRect().top <= threshold) {
          current = el.id;
        } else {
          break;
        }
      }
      setActiveId(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, [refreshKey]);

  if (sections.length < 2) return null;

  function jumpTo(id: string) {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActiveId(id);
  }

  return (
    <nav
      aria-label="章节导航"
      className="group/rail hidden xl:flex fixed right-7 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-1 py-2"
    >
      {sections.map((sec) => {
        const isActive = activeId === sec.id;
        const isHovered = hoveredId === sec.id;
        return (
          <button
            key={sec.id}
            type="button"
            onClick={() => jumpTo(sec.id)}
            onMouseEnter={() => setHoveredId(sec.id)}
            onMouseLeave={() => setHoveredId(null)}
            onFocus={() => setHoveredId(sec.id)}
            onBlur={() => setHoveredId(null)}
            aria-current={isActive ? 'true' : undefined}
            className="flex items-center justify-end gap-3 py-1.5 pl-4 pr-0.5 cursor-pointer bg-transparent border-0 outline-none"
          >
            <span
              className="t-meta whitespace-nowrap px-2 py-0.5 rounded opacity-0 translate-x-1.5 pointer-events-none group-hover/rail:opacity-100 group-hover/rail:translate-x-0 group-hover/rail:pointer-events-auto group-focus-within/rail:opacity-100 group-focus-within/rail:translate-x-0 transition-all duration-200"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--s-bg) 90%, transparent)',
                backdropFilter: 'blur(4px)',
                color: isActive
                  ? 'var(--s-accent)'
                  : isHovered
                    ? 'var(--s-ink)'
                    : 'var(--s-muted)',
              }}
            >
              <span className="tnum mr-2 opacity-70">{sec.index}</span>
              <span>{sec.title}</span>
            </span>

            <span
              className="block rounded-full transition-all duration-200"
              style={{
                height: isActive ? '2px' : '1.5px',
                width: isActive ? '24px' : isHovered ? '18px' : '12px',
                backgroundColor: isActive
                  ? 'var(--s-accent)'
                  : isHovered
                    ? 'var(--s-ink)'
                    : 'var(--s-muted)',
                opacity: isActive ? 1 : isHovered ? 0.85 : 0.36,
              }}
            />
          </button>
        );
      })}
    </nav>
  );
}
