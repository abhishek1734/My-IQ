'use client';

import { animate, inView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, type ComponentPropsWithoutRef } from 'react';

const ease = [0.22, 1, 0.36, 1] as const;

export function MotionSequence({
  as: Tag = 'div', items = ':scope > *', children, ...props
}: ComponentPropsWithoutRef<'div'> & {
  as?: 'div' | 'main' | 'section';
  items?: string;
}) {
  const scope = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !scope.current) return;

    const elements = Array.from(scope.current.querySelectorAll<HTMLElement>(items)).filter(item => {
      const bounds = item.getBoundingClientRect();
      return bounds.height > 0 && (bounds.top >= window.innerHeight || bounds.bottom <= 0);
    });
    for (const item of elements) item.setAttribute('data-motion-item', 'pending');

    const active = new Map<HTMLElement, { cancel: () => void; opacity: string }>();
    const stopObserving = inView(elements, element => {
      const item = element as HTMLElement;
      if (item.getAttribute('data-motion-item') !== 'pending') return;
      item.setAttribute('data-motion-item', 'playing');
      const opacity = item.style.opacity;
      const fullOpacity = Number(getComputedStyle(item).opacity);
      const delay = Math.min(elements.indexOf(item), 4) * 0.085;
      const playback = animate(item, { opacity: [0, fullOpacity] }, {
        delay,
        duration: 0.9,
        ease,
        onComplete: () => {
          item.style.opacity = opacity;
          item.removeAttribute('data-motion-item');
          active.delete(item);
        },
      });
      active.set(item, { cancel: () => playback.cancel(), opacity });

      return () => {
        if (!active.delete(item)) return;
        playback.cancel();
        item.style.opacity = opacity;
        item.setAttribute('data-motion-item', 'pending');
      };
    });

    return () => {
      stopObserving();
      for (const [item, { cancel, opacity }] of active) {
        cancel();
        item.style.opacity = opacity;
      }
      for (const item of elements) item.removeAttribute('data-motion-item');
    };
  }, [items, reducedMotion]);

  return <Tag ref={element => { scope.current = element; }} {...props}>{children}</Tag>;
}
