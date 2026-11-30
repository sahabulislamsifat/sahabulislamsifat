import type { Transition, Variants } from "framer-motion";

/** Shared tactile spring physics aligned with the visual architecture. */
export const SPRING_PHYSICS: Transition = {
  type: "spring",
  stiffness: 320,
  damping: 30,
  mass: 0.8,
} as const;

export const DEFAULT_VIEWPORT = {
  once: true,
  amount: 0.2,
} as const;

/** GPU-composited opacity-only reveal variant. */
export const fadeRevealVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: SPRING_PHYSICS,
  },
};

/** GPU-composited vertical transform + opacity subtle reveal variant. */
export const slideUpRevealVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 12,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: SPRING_PHYSICS,
  },
};

/** Stagger container for coordinated subtle group entrances. */
export const staggerContainerVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.02,
    },
  },
};
