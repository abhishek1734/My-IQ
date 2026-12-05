import type { MetadataRoute } from 'next';
import { brand } from '../lib/brand';

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/report', '/dashboard', '/member', '/settings', '/api/', '/auth/'] },
    ...(brand.siteUrl ? { sitemap: new URL('sitemap.xml', brand.siteUrl).href } : {}),
  };
}
