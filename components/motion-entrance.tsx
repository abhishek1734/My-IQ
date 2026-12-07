'use client';

import { animate, inView, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';

const visible = { opacity: 1, y: 0 };
const ease = [0.22, 1, 0.36, 1] as const;

export function MotionEntrance({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();

  return <motion.div
    className="motion-entrance"
    initial={reducedMotion ? false : { opacity: 0.65, y: 16 }}
    animate={visible}
    transition={{ duration: reducedMotion ? 0 : 0.48, ease }}
  >{children}</motion.div>;
}

export function MotionSequence({
  as: Tag = 'div', items = ':scope > *', quick = false, children, ...props
}: ComponentPropsWithoutRef<'div'> & {
  as?: 'div' | 'main' | 'section';
  items?: string;
  quick?: boolean;
}) {
  const scope = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !scope.current) return;

    const elements = Array.from(scope.current.querySelectorAll<HTMLElement>(items));
    const active = new Map<HTMLElement, { cancel: () => void; opacity: string }>();
    const stopObserving = inView(elements, element => {
      const item = element as HTMLElement;
      const opacity = item.style.opacity;
      const fullOpacity = Number(getComputedStyle(item).opacity);
      const delay = Math.min(elements.indexOf(item), 4) * (quick ? 0.028 : 0.065);
      const playback = animate(item, { opacity: [fullOpacity * 0.55, fullOpacity] }, {
        delay,
        duration: quick ? 0.22 : 0.46,
        ease,
        onComplete: () => {
          item.style.opacity = opacity;
          item.removeAttribute('data-motion-item');
          active.delete(item);
        },
      });
      item.setAttribute('data-motion-item', '');
      active.set(item, { cancel: () => playback.cancel(), opacity });
    }, { margin: '0px 0px -16px 0px' });

    return () => {
      stopObserving();
      for (const [item, { cancel, opacity }] of active) {
        cancel();
        item.style.opacity = opacity;
        item.removeAttribute('data-motion-item');
      }
    };
  }, [items, quick, reducedMotion]);

  return <Tag ref={element => { scope.current = element; }} {...props}>{children}</Tag>;
}
