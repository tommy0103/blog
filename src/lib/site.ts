const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : 'http://localhost:3100');

export const site = {
  name: 'Yuu',
  author: 'Yuu',
  title: 'Yuu',
  tagline: 'Wir müssen wissen. Wir werden wissen.',
  taglineLines: ['Wir müssen wissen.', 'Wir werden wissen.'] as const,
  description: '写关于智能、系统结构与第一性原理的长文，也偶尔放一些随手记下的短笔记。',
  descriptionEn: 'Essays on intelligence, system structure, and first principles—plus occasional brief notes.',
  url: siteUrl,
  locale: 'zh_CN',
} as const;
