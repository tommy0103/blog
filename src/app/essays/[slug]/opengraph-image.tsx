import { getAllPosts } from '@/lib/content';
import { OG_SIZE, renderEssayOgImage } from '@/lib/og-essay';

export const runtime = 'nodejs';
export const alt = 'Essay cover card';
export const size = OG_SIZE;
export const contentType = 'image/png';

export function generateStaticParams() {
  return getAllPosts('essays').map((p) => ({ slug: p.slug }));
}

export default async function EssayOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return renderEssayOgImage(slug, 'zh');
}
