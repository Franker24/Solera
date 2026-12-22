import type { Transition } from 'motion/react';

export const SOLERA_EASE = [0.22, 0.61, 0.36, 1] as const;

export const UI_TRANSITION: Transition = {
  duration: 0.45,
  ease: SOLERA_EASE,
};

export const FAST_UI_TRANSITION: Transition = {
  duration: 0.18,
  ease: [0.16, 1, 0.3, 1],
};

export const PANEL_FADE_VARIANTS = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
};
