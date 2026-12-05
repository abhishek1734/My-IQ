import type { Metadata } from 'next';
import '@fontsource-variable/inter';
import '@fontsource-variable/plus-jakarta-sans';
import './style.css';
import { brand } from '../lib/brand';
import { canonicalOrigin } from '../lib/seo';

export const metadata: Metadata = {
  title: { default: 'Cogniva | Online Cognitive Assessment', template: '%s | Cogniva' },
  description: brand.description,
  metadataBase: brand.siteUrl ? new URL(brand.siteUrl) : canonicalOrigin,
  ...(process.env.VERCEL_ENV === 'preview' ? { robots: { index: false, follow: true } } : {}),
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-scroll-behavior="smooth"><body><a className="skip" href="#main">Skip to content</a>{children}</body></html>;
}
