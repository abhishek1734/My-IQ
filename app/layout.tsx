import type { Metadata } from 'next';
import '@fontsource-variable/inter';
import '@fontsource-variable/plus-jakarta-sans';
import './style.css';
import { brand } from '../lib/brand';

export const metadata: Metadata = {
  title: { default: 'Cogniva | Online Cognitive Assessment', template: '%s | Cogniva' },
  description: brand.description,
  ...(brand.siteUrl ? { metadataBase: new URL(brand.siteUrl) } : {}),
  openGraph: { title: 'Cogniva | Online Cognitive Assessment', description: brand.description, type: 'website' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-scroll-behavior="smooth"><body><a className="skip" href="#main">Skip to content</a>{children}</body></html>;
}
