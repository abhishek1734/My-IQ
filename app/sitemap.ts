import type { MetadataRoute } from 'next';
import { brand } from '../lib/brand';

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['/', '/assessment', '/how-it-works', '/sample-report', '/methodology', '/training', '/courses', '/pricing', '/about', '/faq', '/help', '/contact', '/verify', '/privacy', '/terms', '/subscription-policy'];
  return brand.siteUrl ? paths.map(path => ({ url: new URL(path.slice(1), brand.siteUrl).href })) : [];
}
