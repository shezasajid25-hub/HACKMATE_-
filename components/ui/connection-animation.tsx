"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Zap, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { connectionPulse, ripple } from "@/lib/animations";

// ============================================================================
// CONNECTION ANIMATION COMPONENT
// ============================================================================

export interface ConnectionAnimationProps {
  isActive: boolean;
  onComplete?: () => void;
  className?: string;
}

export const ConnectionAnimation: React.FC<ConnectionAnimationProps> = ({
  isActive,
  onComplete,
  className,
}) => {
  React.useEffect(() => {
    if (isActive && onComplete) {
      const timer = setTimeout(onComplete, 1500);
      return () => clearTimeout(timer);
    }
  }, [isActive, onComplete]);

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          className={cn(
            "fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm",
            className
          )}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="relative">
            {/* Ripple effects */}
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="absolute inset-0 rounded-full border-2 border-[var(--accent-purple)]"
                variants={ripple}
                initial="initial"
                animate="animate"
                transition={{ delay: i * 0.2 }}
              />
            ))}

            {/* Center icon */}
            <motion.div
              className="glass-card-strong glow-intense relative z-10 flex h-24 w-24 items-center justify-center rounded-full"
              variants={connectionPulse}
              initial="initial"
              animate="animate"
            >
              <Zap className="h-12 w-12 text-[var(--accent-purple)]" />
            </motion.div>

            {/* Connecting text */}
            <motion.p
              className="mt-6 text-center text-lg font-semibold text-[var(--text-primary)]"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              Connecting...
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// ============================================================================
// SUCCESS CONNECTION ANIMATION
// ============================================================================

export interface SuccessConnectionProps {
  isActive: boolean;
  message?: string;
  onComplete?: () => void;
  className?: string;
}

export const SuccessConnection: React.FC<SuccessConnectionProps> = ({
  isActive,
  message = "Connection Successful!",
  onComplete,
  className,
}) => {
  React.useEffect(() => {
    if (isActive && onComplete) {
      const timer = setTimeout(onComplete, 2000);
      return () => clearTimeout(timer);
    }
  }, [isActive, onComplete]);

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          className={cn(
            "fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm",
            className
          )}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="flex flex-col items-center"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 180 }}
            transition={{ type: "spring", damping: 15, stiffness: 200 }}
          >
            {/* Success checkmark */}
            <motion.div
              className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[var(--accent-purple)] to-[var(--accent-pink)] shadow-2xl"
              animate={{
                boxShadow: [
                  "0 0 20px rgba(168, 85, 247, 0.5)",
                  "0 0 60px rgba(168, 85, 247, 0.8)",
                  "0 0 20px rgba(168, 85, 247, 0.5)",
                ],
              }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <Check className="h-12 w-12 text-white" strokeWidth={3} />
            </motion.div>

            {/* Success message */}
            <motion.p
              className="mt-6 text-center text-xl font-bold text-[var(--text-primary)]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              {message}
            </motion.p>

            {/* Confetti particles */}
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute h-2 w-2 rounded-full"
                style={{
                  background:
                    i % 3 === 0
                      ? "var(--accent-purple)"
                      : i % 3 === 1
                        ? "var(--accent-teal)"
                        : "var(--accent-pink)",
                  left: "50%",
                  top: "50%",
                }}
                animate={{
                  x: [0, Math.cos((i * Math.PI) / 6) * 100],
                  y: [0, Math.sin((i * Math.PI) / 6) * 100],
                  opacity: [1, 0],
                  scale: [1, 0],
                }}
                transition={{
                  duration: 1,
                  delay: 0.3,
                  ease: "easeOut",
                }}
              />
            ))}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// ============================================================================
// INLINE CONNECTION PULSE (for buttons)
// ============================================================================

export interface InlineConnectionPulseProps {
  isActive: boolean;
  className?: string;
}

export const InlineConnectionPulse: React.FC<InlineConnectionPulseProps> = ({
  isActive,
  className,
}) => {
  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          className={cn("flex items-center gap-2", className)}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
        >
          <motion.div
            className="h-2 w-2 rounded-full bg-[var(--accent-purple)]"
            animate={{
              scale: [1, 1.5, 1],
              opacity: [1, 0.5, 1],
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          <span className="text-sm font-medium text-[var(--text-secondary)]">Connecting...</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// ============================================================================
// TEAM FORMATION ANIMATION
// ============================================================================

export interface TeamFormationProps {
  isActive: boolean;
  memberCount?: number;
  onComplete?: () => void;
  className?: string;
}

export const TeamFormation: React.FC<TeamFormationProps> = ({
  isActive,
  memberCount = 4,
  onComplete,
  className,
}) => {
  React.useEffect(() => {
    if (isActive && onComplete) {
      const timer = setTimeout(onComplete, 2500);
      return () => clearTimeout(timer);
    }
  }, [isActive, onComplete]);

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          className={cn(
            "fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm",
            className
          )}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="relative">
            {/* Member circles */}
            {[...Array(memberCount)].map((_, i) => {
              const angle = (i * 2 * Math.PI) / memberCount;
              const radius = 80;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;

              return (
                <motion.div
                  key={i}
                  className="glass-card-strong absolute flex h-16 w-16 items-center justify-center rounded-full border-2 border-[var(--accent-purple)]"
                  initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
                  animate={{
                    x,
                    y,
                    opacity: 1,
                    scale: 1,
                  }}
                  transition={{
                    delay: i * 0.2,
                    type: "spring",
                    damping: 15,
                    stiffness: 200,
                  }}
                >
                  <Users className="h-8 w-8 text-[var(--accent-purple)]" />
                </motion.div>
              );
            })}

            {/* Center icon */}
            <motion.div
              className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[var(--accent-purple)] to-[var(--accent-teal)] shadow-2xl"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{
                delay: memberCount * 0.2,
                type: "spring",
                damping: 15,
                stiffness: 200,
              }}
            >
              <Check className="h-12 w-12 text-white" strokeWidth={3} />
            </motion.div>

            {/* Formation text */}
            <motion.p
              className="mt-32 text-center text-xl font-bold text-[var(--text-primary)]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: memberCount * 0.2 + 0.3 }}
            >
              Team Formed!
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
