import type { MetadataRoute } from 'next';
import { canonicalUrl, publicPaths } from '../lib/seo';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.map(path => ({ url: canonicalUrl(path) }));
}
