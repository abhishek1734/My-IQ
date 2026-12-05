import type { Metadata } from 'next';
import '@fontsource-variable/inter';
import '@fontsource-variable/plus-jakarta-sans';
import './style.css';
import { brand } from '../lib/brand';
import { SpeedInsights } from '@vercel/speed-insights/next';

export const metadata: Metadata = {
  title: { default: 'Cogniva | Discover how your mind works', template: '%s | Cogniva' },
  description: brand.description,
  ...(brand.siteUrl ? { metadataBase: new URL(brand.siteUrl) } : {}),
  openGraph: { title: brand.name, description: brand.description, type: 'website' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><a className="skip" href="#main">Skip to content</a>{children}<SpeedInsights /></body></html>;
}
