'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';

export function MotionEntrance({ children, className, quick = false, whenInView = false }: {
  children: ReactNode;
  className?: string;
  quick?: boolean;
  whenInView?: boolean;
}) {
  const reducedMotion = useReducedMotion();

  return <motion.div
    className={className ? 'motion-entrance ' + className : 'motion-entrance'}
    initial={{ y: quick ? 5 : 16 }}
    animate={whenInView ? undefined : { y: 0 }}
    whileInView={whenInView ? { y: 0 } : undefined}
    viewport={whenInView ? { once: true, margin: '0px 0px -40px 0px' } : undefined}
    transition={{ duration: reducedMotion ? 0 : quick ? 0.2 : 0.48, ease: [0.22, 1, 0.36, 1] }}
  >{children}</motion.div>;
}
