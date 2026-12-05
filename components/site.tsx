import Link from 'next/link';
import { ArrowRight, Brain, Menu } from 'lucide-react';
import { brand } from '../lib/brand';

const navigation = [
  ['How it works', '/#how-it-works'],
  ['Sample report', '/sample-report'],
  ['Brain training', '/training'],
  ['Pricing', '/pricing'],
];

export function Logo() {
  return <Link className="logo" href="/" aria-label={brand.name + ' home'}><span className="logo-mark"><Brain size={23} /></span>{brand.name}<span className="logo-dot">.</span></Link>;
}

export function StartButton({ label = 'Start IQ test' }: { label?: string }) {
  return <Link className="button primary" href="/assessment">{label}<ArrowRight size={17} /></Link>;
}

export function Header() {
  return <header className="header"><div className="wrap nav-wrap">
    <Logo />
    <nav className="desktop-nav" aria-label="Primary">{navigation.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</nav>
    <div className="nav-actions"><Link className="sign-in" href="/sign-in">Sign in</Link><StartButton />
    <details className="mobile-nav"><summary aria-label="Open navigation"><Menu size={22} /></summary><nav aria-label="Mobile primary">{navigation.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}<Link href="/sign-in">Sign in</Link></nav></details></div>
  </div></header>;
}

export function Footer() {
  const columns = [
    ['Explore', 'How it works|/#how-it-works', 'Sample report|/sample-report', 'Brain training|/training', 'Learning library|/courses'],
    ['Cogniva', 'About|/about', 'Methodology|/methodology', 'Pricing|/pricing', 'Help center|/help', 'Contact|/contact'],
    ['Account and policies', 'Your dashboard|/dashboard', 'Certificate verification|/verify', 'Privacy|/privacy', 'Terms|/terms', 'Subscription and refunds|/subscription-policy'],
  ];
  return <footer className="footer"><div className="wrap footer-grid">
    <div><Logo /><p>Understand how you think.</p></div>
    {columns.map(([title, ...links]) => <div key={title}><strong>{title}</strong>{links.map(item => { const [label, href] = item.split('|'); return <Link key={href} href={href}>{label}</Link>; })}</div>)}
    <small>© {new Date().getFullYear()} {brand.name}</small>
  </div></footer>;
}

export function PublicPage({ children }: { children: React.ReactNode }) {
  return <><Header /><main id="main" className="wrap content-page">{children}</main><Footer /></>;
}
