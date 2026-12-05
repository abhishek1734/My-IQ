'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';

export function MotionEntrance({ children, className, quick = false }: {
  children: ReactNode;
  className?: string;
  quick?: boolean;
}) {
  const reducedMotion = useReducedMotion();

  return <motion.div
    className={className ? 'motion-entrance ' + className : 'motion-entrance'}
    initial={{ y: quick ? 5 : 12 }}
    animate={{ y: 0 }}
    transition={{ duration: reducedMotion ? 0 : quick ? 0.2 : 0.4, ease: [0.2, 0.65, 0.3, 1] }}
  >{children}</motion.div>;
}
