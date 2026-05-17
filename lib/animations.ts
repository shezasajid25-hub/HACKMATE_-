/**
 * 🎭 Framer Motion Animation Library
 * Complete animation variants for HackMate UI
 */

import type { Variants, Transition } from "framer-motion";

// ============================================================================
// BASIC ANIMATIONS
// ============================================================================

export const fadeIn: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

export const fadeInUp: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

export const fadeInDown: Variants = {
  initial: { opacity: 0, y: -20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 20 },
};

export const slideUp: Variants = {
  initial: { y: 20, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  exit: { y: -20, opacity: 0 },
};

export const slideDown: Variants = {
  initial: { y: -20, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  exit: { y: 20, opacity: 0 },
};

export const slideLeft: Variants = {
  initial: { x: 20, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  exit: { x: -20, opacity: 0 },
};

export const slideRight: Variants = {
  initial: { x: -20, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  exit: { x: 20, opacity: 0 },
};

export const scaleIn: Variants = {
  initial: { scale: 0.9, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  exit: { scale: 0.9, opacity: 0 },
};

export const scaleUp: Variants = {
  initial: { scale: 0.8, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  exit: { scale: 1.1, opacity: 0 },
};

// ============================================================================
// PULSE & GLOW ANIMATIONS
// ============================================================================

export const pulse: Variants = {
  animate: {
    scale: [1, 1.05, 1],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

export const pulseGlow: Variants = {
  animate: {
    boxShadow: [
      "0 0 20px rgba(168, 85, 247, 0.5)",
      "0 0 40px rgba(168, 85, 247, 0.8)",
      "0 0 20px rgba(168, 85, 247, 0.5)",
    ],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

export const glowPulse: Variants = {
  animate: {
    boxShadow: [
      "0 0 20px rgba(168, 85, 247, 0.5)",
      "0 0 40px rgba(168, 85, 247, 0.8), 0 0 60px rgba(168, 85, 247, 0.6)",
      "0 0 20px rgba(168, 85, 247, 0.5)",
    ],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

export const tealGlow: Variants = {
  animate: {
    boxShadow: [
      "0 0 20px rgba(20, 184, 166, 0.5)",
      "0 0 40px rgba(20, 184, 166, 0.8), 0 0 60px rgba(20, 184, 166, 0.6)",
      "0 0 20px rgba(20, 184, 166, 0.5)",
    ],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

// ============================================================================
// SWIPE ANIMATIONS (for matching interface)
// ============================================================================

export const swipeLeft: Variants = {
  exit: {
    x: -300,
    opacity: 0,
    rotate: -10,
    transition: { duration: 0.3 },
  },
};

export const swipeRight: Variants = {
  exit: {
    x: 300,
    opacity: 0,
    rotate: 10,
    transition: { duration: 0.3 },
  },
};

export const swipeUp: Variants = {
  exit: {
    y: -300,
    opacity: 0,
    scale: 0.8,
    transition: { duration: 0.3 },
  },
};

// ============================================================================
// TYPEWRITER EFFECT
// ============================================================================

export const typewriterContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03,
      delayChildren: 0.1,
    },
  },
};

export const typewriterChar: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      damping: 12,
      stiffness: 200,
    },
  },
};

// ============================================================================
// STAGGER ANIMATIONS
// ============================================================================

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      damping: 12,
      stiffness: 100,
    },
  },
};

export const staggerFast: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

// ============================================================================
// HOVER & TAP EFFECTS
// ============================================================================

export const hoverScale: Variants = {
  whileHover: { scale: 1.05 },
  whileTap: { scale: 0.95 },
};

export const hoverLift: Variants = {
  whileHover: {
    y: -5,
    boxShadow: "0 10px 30px rgba(168, 85, 247, 0.3)",
  },
  whileTap: { y: 0 },
};

export const hoverGlow: Variants = {
  whileHover: {
    boxShadow: "0 0 30px rgba(168, 85, 247, 0.6)",
    transition: { duration: 0.3 },
  },
};

export const buttonHover: Variants = {
  whileHover: {
    scale: 1.05,
    boxShadow: "0 0 20px rgba(168, 85, 247, 0.5)",
  },
  whileTap: { scale: 0.95 },
};

// ============================================================================
// CONNECTION ANIMATIONS
// ============================================================================

export const connectionLine: Variants = {
  initial: { pathLength: 0, opacity: 0 },
  animate: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 0.8, ease: "easeInOut" },
      opacity: { duration: 0.3 },
    },
  },
};

export const connectionPulse: Variants = {
  initial: { scale: 0, opacity: 0 },
  animate: {
    scale: [0, 1.2, 1],
    opacity: [0, 1, 1],
    transition: {
      duration: 0.6,
      ease: "easeOut",
    },
  },
};

export const ripple: Variants = {
  initial: { scale: 0, opacity: 0.8 },
  animate: {
    scale: 2,
    opacity: 0,
    transition: {
      duration: 1,
      ease: "easeOut",
    },
  },
};

// ============================================================================
// SUCCESS & CELEBRATION ANIMATIONS
// ============================================================================

export const successBounce: Variants = {
  initial: { scale: 0, rotate: -180 },
  animate: {
    scale: 1,
    rotate: 0,
    transition: {
      type: "spring",
      damping: 10,
      stiffness: 200,
    },
  },
};

export const celebration: Variants = {
  initial: { scale: 0, opacity: 0 },
  animate: {
    scale: [0, 1.2, 1],
    opacity: [0, 1, 1],
    transition: {
      duration: 0.5,
      times: [0, 0.6, 1],
      ease: "easeOut",
    },
  },
};

export const confetti: Variants = {
  initial: { y: -20, opacity: 0, rotate: 0 },
  animate: {
    y: 100,
    opacity: [0, 1, 0],
    rotate: 360,
    transition: {
      duration: 2,
      ease: "easeOut",
    },
  },
};

// ============================================================================
// CARD ANIMATIONS
// ============================================================================

export const cardFlip: Variants = {
  initial: { rotateY: 0 },
  animate: { rotateY: 180 },
  exit: { rotateY: 0 },
};

export const cardStack: Variants = {
  initial: { scale: 0.9, y: 20, opacity: 0 },
  animate: (i: number) => ({
    scale: 1 - i * 0.05,
    y: i * 10,
    opacity: 1,
    transition: {
      delay: i * 0.1,
    },
  }),
};

export const cardReveal: Variants = {
  initial: { rotateX: -90, opacity: 0 },
  animate: {
    rotateX: 0,
    opacity: 1,
    transition: {
      type: "spring",
      damping: 15,
      stiffness: 100,
    },
  },
};

// ============================================================================
// MODAL & POPUP ANIMATIONS
// ============================================================================

export const modalBackdrop: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

export const modalContent: Variants = {
  initial: { scale: 0.9, opacity: 0, y: 20 },
  animate: {
    scale: 1,
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      damping: 20,
      stiffness: 300,
    },
  },
  exit: {
    scale: 0.9,
    opacity: 0,
    y: 20,
    transition: { duration: 0.2 },
  },
};

export const popupSlide: Variants = {
  initial: { y: "100%", opacity: 0 },
  animate: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      damping: 25,
      stiffness: 300,
    },
  },
  exit: {
    y: "100%",
    opacity: 0,
    transition: { duration: 0.3 },
  },
};

// ============================================================================
// LOADING ANIMATIONS
// ============================================================================

export const spinner: Variants = {
  animate: {
    rotate: 360,
    transition: {
      duration: 1,
      repeat: Infinity,
      ease: "linear",
    },
  },
};

export const dots: Variants = {
  animate: (i: number) => ({
    y: [0, -10, 0],
    transition: {
      duration: 0.6,
      repeat: Infinity,
      delay: i * 0.1,
    },
  }),
};

export const skeleton: Variants = {
  animate: {
    opacity: [0.5, 1, 0.5],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

// ============================================================================
// TRANSITION PRESETS
// ============================================================================

export const transitions = {
  smooth: { duration: 0.3, ease: "easeOut" } as Transition,
  spring: { type: "spring", damping: 20, stiffness: 300 } as Transition,
  bouncy: { type: "spring", damping: 10, stiffness: 200 } as Transition,
  slow: { duration: 0.6, ease: "easeInOut" } as Transition,
  fast: { duration: 0.15, ease: "easeOut" } as Transition,
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

export const createStagger = (staggerChildren = 0.1, delayChildren = 0) => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren,
      delayChildren,
    },
  },
});

export const createSlide = (direction: "up" | "down" | "left" | "right", distance = 20) => {
  const axis = direction === "up" || direction === "down" ? "y" : "x";
  const value = direction === "up" || direction === "left" ? -distance : distance;

  return {
    initial: { [axis]: value, opacity: 0 },
    animate: { [axis]: 0, opacity: 1 },
    exit: { [axis]: -value, opacity: 0 },
  };
};

export const createScale = (from = 0.9, to = 1) => ({
  initial: { scale: from, opacity: 0 },
  animate: { scale: to, opacity: 1 },
  exit: { scale: from, opacity: 0 },
});
