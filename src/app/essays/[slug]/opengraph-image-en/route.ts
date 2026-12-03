import { getAllPosts } from '@/lib/content';
import { renderEssayOgImage } from '@/lib/og-essay';

export const runtime = 'nodejs';
export const dynamic = 'force-static';

export function generateStaticParams() {
  return getAllPosts('essays').map((p) => ({ slug: p.slug }));
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  return renderEssayOgImage(slug, 'en');
}
