'use client';

import { useState } from 'react';

interface CopyLinkButtonProps {
  lang?: 'zh' | 'en';
}

export function CopyLinkButton({ lang = 'zh' }: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  const label =
    lang === 'en'
      ? copied
        ? 'Link copied'
        : 'Copy link'
      : copied
        ? '已复制链接'
        : '复制链接';

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="shrink-0 t-meta pb-0.5 cursor-pointer transition-opacity hover:opacity-70"
      style={{
        borderBottom: '1px solid var(--s-rule)',
        color: copied ? 'var(--s-accent)' : 'var(--s-ink)',
        background: 'transparent',
      }}
    >
      {label}
    </button>
  );
}
