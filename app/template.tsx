import type { ReactNode } from 'react';
import { MotionEntrance } from '../components/motion-entrance';

export default function Template({ children }: { children: ReactNode }) {
  return <MotionEntrance>{children}</MotionEntrance>;
}
