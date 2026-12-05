'use client';

import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';

export function MobileNavigation({ links, logo, start }: {
  links: ReadonlyArray<readonly [string, string]>;
  logo: ReactNode;
  start: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const closeOnDesktop = () => {
      if (desktop.matches) dialog.current?.close();
    };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  function closeOnLink(event: MouseEvent<HTMLDialogElement>) {
    if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey &&
        event.target instanceof Element && event.target.closest('a[href]')) {
      dialog.current?.close();
    }
  }

  return <div className="mobile-nav">
    <button className="nav-icon-button" aria-label="Open navigation" aria-haspopup="dialog"
      aria-controls="mobile-navigation" aria-expanded={open} onClick={() => {
        dialog.current?.showModal();
        setOpen(true);
      }}><Menu size={23} aria-hidden="true" /></button>
    <dialog id="mobile-navigation" ref={dialog} className="mobile-nav-dialog" aria-label="Site navigation"
      onClick={closeOnLink} onClose={() => setOpen(false)}>
      <div className="mobile-menu-inner">
        <div className="mobile-menu-header">
          {logo}
          <button className="nav-icon-button" aria-label="Close navigation" autoFocus
            onClick={() => dialog.current?.close()}><X size={23} aria-hidden="true" /></button>
        </div>
        <nav className="mobile-menu-links" aria-label="Mobile primary">
          {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <div className="mobile-menu-actions">
          <Link className="mobile-menu-sign-in" href="/sign-in">Sign in</Link>
          {start}
        </div>
      </div>
    </dialog>
  </div>;
}
