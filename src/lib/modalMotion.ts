import type { Transition } from 'framer-motion';

/**
 * Shared spring physics presets for all dialogs, modals, and confirmation sheets.
 * Tuned for a crisp, tactile spring pop-in (~230ms settle) using compositor-only
 * transforms (`scale`, `y`) and `opacity`, honoring `prefers-reduced-motion` via
 * Framer Motion's `<MotionConfig reducedMotion="user">` in App.tsx.
 */
export const MODAL_SPRING_TRANSITION: Transition = {
  type: 'spring',
  stiffness: 430,
  damping: 29,
  mass: 0.78,
};

export const MODAL_SHEET_SPRING_TRANSITION: Transition = {
  type: 'spring',
  stiffness: 400,
  damping: 31,
  mass: 0.82,
};

export const MODAL_BACKDROP_TRANSITION: Transition = {
  duration: 0.18,
  ease: [0.16, 1, 0.3, 1],
};

export const MODAL_DIALOG_INITIAL = {
  opacity: 0,
  scale: 0.93,
  y: 16,
} as const;

export const MODAL_DIALOG_ANIMATE = {
  opacity: 1,
  scale: 1,
  y: 0,
} as const;

export const MODAL_DIALOG_EXIT = {
  opacity: 0,
  scale: 0.95,
  y: 10,
  transition: { duration: 0.14, ease: [0.4, 0, 1, 1] as const },
};

export const MODAL_TOP_INITIAL = {
  opacity: 0,
  scale: 0.95,
  y: -14,
} as const;

export const MODAL_TOP_EXIT = {
  opacity: 0,
  scale: 0.96,
  y: -10,
  transition: { duration: 0.14, ease: [0.4, 0, 1, 1] as const },
};
