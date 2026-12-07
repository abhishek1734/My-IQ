'use client';

import { animate, inView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, type ComponentPropsWithoutRef } from 'react';

const ease = [0.22, 1, 0.36, 1] as const;

export function MotionSequence({
  as: Tag = 'div', items = ':scope > *', revealOnMount = false, children, ...props
}: ComponentPropsWithoutRef<'div'> & {
  as?: 'div' | 'main' | 'section';
  items?: string;
  revealOnMount?: boolean;
}) {
  const scope = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !scope.current) return;

    const elements = Array.from(scope.current.querySelectorAll<HTMLElement>(items)).filter(item => {
      const bounds = item.getBoundingClientRect();
      return bounds.height > 0 && (revealOnMount || bounds.top >= window.innerHeight || bounds.bottom <= 0);
    });
    for (const item of elements) item.setAttribute('data-motion-item', 'pending');

    const active = new Map<HTMLElement, () => void>();
    const stopObserving = inView(elements, element => {
      const item = element as HTMLElement;
      if (item.getAttribute('data-motion-item') !== 'pending') return;
      const slideDistance = Number.parseFloat(getComputedStyle(item).translate.split(' ')[1] ?? '0');
      item.setAttribute('data-motion-item', 'playing');
      const opacity = item.style.opacity;
      const translate = item.style.translate;
      const fullOpacity = Number(getComputedStyle(item).opacity);
      const restore = () => {
        item.style.opacity = opacity;
        item.style.translate = translate;
      };
      const delay = Math.min(elements.indexOf(item), 4) * 0.085;
      const update = (progress: number) => {
        item.style.opacity = String(fullOpacity * progress);
        item.style.translate = `0 ${slideDistance * (1 - progress)}px`;
      };
      update(0);
      const playback = animate(0, 1, {
        delay,
        duration: 0.9,
        ease,
        onUpdate: update,
        onComplete: () => {
          restore();
          item.removeAttribute('data-motion-item');
          active.delete(item);
        },
      });
      const cancel = () => {
        playback.stop();
        restore();
      };
      active.set(item, cancel);

      return () => {
        if (!active.delete(item)) return;
        cancel();
        item.setAttribute('data-motion-item', 'pending');
      };
    });

    return () => {
      stopObserving();
      for (const cancel of active.values()) cancel();
      for (const item of elements) item.removeAttribute('data-motion-item');
    };
  }, [items, reducedMotion, revealOnMount]);

  return <Tag ref={element => { scope.current = element; }} {...props}>{children}</Tag>;
}
