'use client';

import { useEffect, useState, type ReactNode } from 'react';

type ScrollState = 'top' | 'shown' | 'hidden';

export function ScrollHeader({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ScrollState>('top');

  useEffect(() => {
    const position = () => {
      const root = document.documentElement;
      return Math.max(0, Math.min(window.scrollY, root.scrollHeight - root.clientHeight));
    };
    let reference = position();
    let frame: number | null = null;
    setState(reference > 1 ? 'shown' : 'top');

    function update() {
      frame = null;
      const current = position();
      const delta = current - reference;

      if (current <= 1) {
        reference = current;
        setState('top');
      } else if (Math.abs(delta) >= 5) {
        reference = current;
        setState(delta > 0 ? 'shown' : 'hidden');
      } else {
        setState(previous => previous === 'top' ? 'shown' : previous);
      }
    }

    function onScroll() {
      if (frame === null) frame = window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  return <header className="header scroll-header" data-scroll-state={state}>{children}</header>;
}
