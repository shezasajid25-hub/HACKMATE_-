"use client";

import * as React from "react";
import Lottie, { LottieComponentProps } from "lottie-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

// ============================================================================
// LOTTIE ANIMATION WRAPPER
// ============================================================================

export interface LottieAnimationProps extends Omit<LottieComponentProps, "animationData" | "size"> {
  animationData: object;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

const sizeClasses = {
  sm: "w-16 h-16",
  md: "w-24 h-24",
  lg: "w-32 h-32",
  xl: "w-48 h-48",
};

export const LottieAnimation: React.FC<LottieAnimationProps> = ({
  animationData,
  className,
  size = "md",
  loop = true,
  autoplay = true,
  ...props
}) => {
  return (
    <div className={cn(sizeClasses[size], className)}>
      <Lottie animationData={animationData} loop={loop} autoplay={autoplay} {...props} />
    </div>
  );
};

// ============================================================================
// ANIMATED LOTTIE (with Framer Motion wrapper)
// ============================================================================

export interface AnimatedLottieProps extends LottieAnimationProps {
  delay?: number;
}

export const AnimatedLottie: React.FC<AnimatedLottieProps> = ({
  delay = 0,
  className,
  ...props
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ delay, duration: 0.4 }}
      className={className}
    >
      <LottieAnimation {...props} />
    </motion.div>
  );
};

// ============================================================================
// SEARCHING ANIMATION (placeholder for robot searching)
// ============================================================================

export const SearchingAnimation: React.FC<{
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}> = ({ className, size = "lg" }) => {
  // Placeholder animation data - replace with actual Lottie JSON
  const _searchingData = {
    v: "5.7.4",
    fr: 30,
    ip: 0,
    op: 60,
    w: 200,
    h: 200,
    nm: "Searching",
    ddd: 0,
    assets: [],
    layers: [],
  };

  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      <motion.div
        animate={{
          rotate: 360,
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "linear",
        }}
        className={cn(sizeClasses[size])}
      >
        <div className="h-full w-full rounded-full border-4 border-[var(--accent-purple)]/20 border-t-[var(--accent-purple)]" />
      </motion.div>
      <motion.p
        className="text-sm font-medium text-[var(--text-secondary)]"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        Searching for matches...
      </motion.p>
    </div>
  );
};

// ============================================================================
// CONNECTING NETWORK ANIMATION
// ============================================================================

export const ConnectingNetworkAnimation: React.FC<{
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}> = ({ className, size = "lg" }) => {
  const nodes = 5;
  const radius = size === "sm" ? 40 : size === "md" ? 60 : size === "lg" ? 80 : 100;

  return (
    <div className={cn("relative", sizeClasses[size], className)}>
      <svg className="h-full w-full" viewBox="0 0 200 200">
        {/* Connection lines */}
        {[...Array(nodes)].map((_, i) => {
          const angle1 = (i * 2 * Math.PI) / nodes;
          const x1 = 100 + Math.cos(angle1) * radius;
          const y1 = 100 + Math.sin(angle1) * radius;

          return [...Array(nodes)].map((_, j) => {
            if (j <= i) return null;
            const angle2 = (j * 2 * Math.PI) / nodes;
            const x2 = 100 + Math.cos(angle2) * radius;
            const y2 = 100 + Math.sin(angle2) * radius;

            return (
              <motion.line
                key={`${i}-${j}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="var(--accent-purple)"
                strokeWidth="1"
                opacity="0.3"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{
                  duration: 1,
                  delay: (i + j) * 0.1,
                  repeat: Infinity,
                  repeatType: "reverse",
                }}
              />
            );
          });
        })}

        {/* Nodes */}
        {[...Array(nodes)].map((_, i) => {
          const angle = (i * 2 * Math.PI) / nodes;
          const x = 100 + Math.cos(angle) * radius;
          const y = 100 + Math.sin(angle) * radius;

          return (
            <motion.circle
              key={i}
              cx={x}
              cy={y}
              r="6"
              fill="var(--accent-teal)"
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.2, 1] }}
              transition={{
                duration: 0.5,
                delay: i * 0.1,
                repeat: Infinity,
                repeatDelay: 2,
              }}
            />
          );
        })}

        {/* Center node */}
        <motion.circle
          cx="100"
          cy="100"
          r="8"
          fill="var(--accent-purple)"
          animate={{
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </svg>
    </div>
  );
};

// ============================================================================
// SUCCESS CHECKMARK ANIMATION
// ============================================================================

export const SuccessCheckmarkAnimation: React.FC<{
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}> = ({ className, size = "md" }) => {
  return (
    <motion.div
      className={cn("relative", sizeClasses[size], className)}
      initial={{ scale: 0, rotate: -180 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", damping: 15, stiffness: 200 }}
    >
      <svg className="h-full w-full" viewBox="0 0 100 100">
        {/* Circle */}
        <motion.circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="var(--success)"
          strokeWidth="4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        />
        {/* Checkmark */}
        <motion.path
          d="M 30 50 L 45 65 L 70 35"
          fill="none"
          stroke="var(--success)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.3, delay: 0.3, ease: "easeOut" }}
        />
      </svg>
    </motion.div>
  );
};

// ============================================================================
// LOADING SPINNER
// ============================================================================

export const LoadingSpinner: React.FC<{
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  color?: "purple" | "teal" | "white";
}> = ({ className, size = "md", color = "purple" }) => {
  const colorClasses = {
    purple: "border-[var(--accent-purple)]",
    teal: "border-[var(--accent-teal)]",
    white: "border-white",
  };

  return (
    <motion.div
      className={cn(
        "rounded-full border-4 border-transparent border-t-current",
        sizeClasses[size],
        colorClasses[color],
        className
      )}
      animate={{ rotate: 360 }}
      transition={{
        duration: 1,
        repeat: Infinity,
        ease: "linear",
      }}
    />
  );
};

// ============================================================================
// CELEBRATION ANIMATION
// ============================================================================

export const CelebrationAnimation: React.FC<{
  className?: string;
  particleCount?: number;
}> = ({ className, particleCount = 20 }) => {
  return (
    <div className={cn("relative h-48 w-48", className)}>
      {[...Array(particleCount)].map((_, i) => {
        const angle = (i * 2 * Math.PI) / particleCount;
        const distance = 100;
        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance;
        const colors = ["var(--accent-purple)", "var(--accent-teal)", "var(--accent-pink)"];
        const color = colors[i % 3];

        return (
          <motion.div
            key={i}
            className="absolute top-1/2 left-1/2 h-3 w-3 rounded-full"
            style={{ background: color }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{
              x,
              y,
              opacity: 0,
              scale: 0,
            }}
            transition={{
              duration: 1.5,
              delay: i * 0.02,
              ease: "easeOut",
            }}
          />
        );
      })}
      <motion.div
        className="absolute top-1/2 left-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-br from-[var(--accent-purple)] to-[var(--accent-teal)]"
        initial={{ scale: 0 }}
        animate={{ scale: [0, 1.2, 1] }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <span className="text-3xl">🎉</span>
      </motion.div>
    </div>
  );
};
