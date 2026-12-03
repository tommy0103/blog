import { evaluate } from '@mdx-js/mdx';
import * as runtime from 'react/jsx-runtime';
import remarkGfm from 'remark-gfm';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import {
  MemoryDiagram,
  HarnessDiagram,
  SubagentDiagram,
} from '@/components/essays/ArchitectureDiagrams';
import { BeamScalingChart } from '@/components/essays/BeamScalingChart';

interface SectionHeadingProps {
  index?: string;
  children: ReactNode;
}

function SectionHeading({ index, children }: SectionHeadingProps) {
  const id = index ? `section-${index}` : undefined;
  return (
    <h2 id={id} data-section-index={index}>
      {index ? (
        <span
          className="hidden xl:block absolute -left-28 top-8 w-20 text-right t-meta tnum"
          style={{ color: 'var(--s-accent)' }}
        >
          {index}
        </span>
      ) : null}
      <span data-section-title>{children}</span>
    </h2>
  );
}

function TableNote({ children }: { children: ReactNode }) {
  return <div className="essay-table-note">{children}</div>;
}

const mdxComponents = {
  MemoryDiagram,
  HarnessDiagram,
  SubagentDiagram,
  BeamScalingChart,
  SectionHeading,
  TableNote,
  table: (props: ComponentPropsWithoutRef<'table'>) => (
    <div className="essay-table-wrap">
      <table {...props} />
    </div>
  ),
  a: (props: ComponentPropsWithoutRef<'a'>) => {
    const isExternal = typeof props.href === 'string' && props.href.startsWith('http');
    return (
      <a
        {...props}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
      />
    );
  },
};

export async function renderMdx(source: string) {
  const { default: MDXContent } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [[remarkGfm, { singleTilde: false }]],
  });

  return <MDXContent components={mdxComponents} />;
}
