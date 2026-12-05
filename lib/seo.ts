import type { Metadata } from 'next';
import { brand } from './brand';

export const canonicalOrigin = new URL('https://mycogniva.vercel.app/');
const socialImage = new URL('cogniva-social.png', canonicalOrigin).href;

const publicPages = {
  '/': ['Online Cognitive Assessment', brand.description],
  '/how-it-works': ['How the Cognitive Assessment Works', 'See what to expect from Cogniva’s 16-question online cognitive assessment, from memory and reasoning tasks to your personal report.'],
  '/sample-report': ['Sample Cognitive Assessment Report', 'See how Cogniva presents correct-answer counts, category results, and explanations in a sample cognitive profile.'],
  '/methodology': ['Cognitive Assessment Scoring and Methodology', 'Learn what Cogniva’s cognitive assessment measures, how correct answers are scored, and what the results can tell you.'],
  '/training': ['Memory, Attention and Pattern Exercises', 'Try short Cogniva exercises for working memory, attention, and pattern recognition.'],
  '/courses': ['Cognitive Skills Learning Library', 'Read short lessons on number patterns, logical reasoning, and how to interpret your cognitive assessment results.'],
  '/pricing': ['Pricing and Free Assessment', 'See what the free Cogniva assessment includes and check current membership availability.'],
  '/about': ['About the Cognitive Assessment', 'Learn about Cogniva’s online cognitive assessment, six-ability reports, and practice exercises.'],
  '/faq': ['Cognitive Assessment FAQ', 'Find answers about assessment length, scoring, saved results, and what Cogniva measures.'],
  '/privacy': ['Privacy and Assessment Data', 'Learn how Cogniva handles guest results, optional responses, and assessment data stored in your browser.'],
} as const;

export function canonicalUrl(path: string) {
  return new URL(path, canonicalOrigin).href;
}

export const publicPaths = Object.keys(publicPages);

export function pageMetadata(path: string, title?: string): Metadata {
  if (!Object.hasOwn(publicPages, path)) return { title, robots: { index: false, follow: true } };

  const [label, description] = publicPages[path as keyof typeof publicPages];
  const socialTitle = path === '/' ? `${brand.name} | ${label}` : `${label} | ${brand.name}`;
  const url = canonicalUrl(path);
  return {
    title: path === '/' ? { absolute: socialTitle } : label,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      siteName: brand.name,
      locale: 'en_US',
      title: socialTitle,
      description,
      url,
      images: [{ url: socialImage, width: 1200, height: 630, alt: 'Cogniva online cognitive assessment' }],
    },
    twitter: { card: 'summary_large_image', title: socialTitle, description, images: [socialImage] },
  };
}

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: brand.name,
  url: canonicalOrigin.href,
  description: brand.description,
  inLanguage: 'en',
};
