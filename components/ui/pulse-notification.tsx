"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Zap, Bell } from "lucide-react";
import { cn } from "@/lib/utils";

// ============================================================================
// PULSE NOTIFICATION COMPONENT
// ============================================================================

export interface PulseNotificationProps {
  isVisible: boolean;
  title: string;
  message: string;
  icon?: React.ReactNode;
  onClose?: () => void;
  autoClose?: boolean;
  autoCloseDelay?: number;
  className?: string;
}

export const PulseNotification: React.FC<PulseNotificationProps> = ({
  isVisible,
  title,
  message,
  icon,
  onClose,
  autoClose = true,
  autoCloseDelay = 5000,
  className,
}) => {
  React.useEffect(() => {
    if (isVisible && autoClose && onClose) {
      const timer = setTimeout(onClose, autoCloseDelay);
      return () => clearTimeout(timer);
    }
  }, [isVisible, autoClose, autoCloseDelay, onClose]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className={cn(
            "glass-card-strong fixed top-4 right-4 z-50 w-80 rounded-xl p-4 shadow-2xl",
            className
          )}
          initial={{ x: 400, opacity: 0, scale: 0.8 }}
          animate={{
            x: 0,
            opacity: 1,
            scale: 1,
            boxShadow: [
              "0 0 20px rgba(168, 85, 247, 0.3)",
              "0 0 40px rgba(168, 85, 247, 0.5)",
              "0 0 20px rgba(168, 85, 247, 0.3)",
            ],
          }}
          exit={{ x: 400, opacity: 0, scale: 0.8 }}
          transition={{
            type: "spring",
            damping: 20,
            stiffness: 300,
            boxShadow: {
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            },
          }}
        >
          <div className="flex items-start gap-3">
            {/* Icon */}
            <motion.div
              className="flex-shrink-0 rounded-full bg-[var(--accent-purple)]/20 p-2"
              animate={{
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              {icon || <Zap className="h-5 w-5 text-[var(--accent-purple)]" />}
            </motion.div>

            {/* Content */}
            <div className="flex-1">
              <h4 className="font-semibold text-[var(--text-primary)]">{title}</h4>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{message}</p>
            </div>

            {/* Close button */}
            {onClose && (
              <button
                onClick={onClose}
                className="flex-shrink-0 rounded-full p-1 text-[var(--text-tertiary)] transition-colors hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Progress bar */}
          {autoClose && (
            <motion.div
              className="mt-3 h-1 rounded-full bg-[var(--accent-purple)]"
              initial={{ width: "100%" }}
              animate={{ width: "0%" }}
              transition={{ duration: autoCloseDelay / 1000, ease: "linear" }}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// ============================================================================
// NEW MATCH NOTIFICATION
// ============================================================================

export interface NewMatchNotificationProps {
  isVisible: boolean;
  matchName: string;
  matchPercentage: number;
  onView?: () => void;
  onClose?: () => void;
  className?: string;
}

export const NewMatchNotification: React.FC<NewMatchNotificationProps> = ({
  isVisible,
  matchName,
  matchPercentage,
  onView,
  onClose,
  className,
}) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className={cn(
            "glass-card-strong fixed top-4 right-4 z-50 w-96 overflow-hidden rounded-2xl shadow-2xl",
            className
          )}
          initial={{ x: 400, opacity: 0, scale: 0.8 }}
          animate={{
            x: 0,
            opacity: 1,
            scale: 1,
          }}
          exit={{ x: 400, opacity: 0, scale: 0.8 }}
          transition={{ type: "spring", damping: 20, stiffness: 300 }}
        >
          {/* Animated background gradient */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-br from-[var(--accent-purple)]/20 to-[var(--accent-teal)]/20"
            animate={{
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          <div className="relative p-6">
            {/* Close button */}
            {onClose && (
              <button
                onClick={onClose}
                className="absolute top-4 right-4 rounded-full p-1 text-[var(--text-tertiary)] transition-colors hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}

            {/* Icon */}
            <motion.div
              className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[var(--accent-purple)] to-[var(--accent-teal)]"
              animate={{
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Zap className="h-8 w-8 text-white" />
            </motion.div>

            {/* Content */}
            <h3 className="mb-2 text-xl font-bold text-[var(--text-primary)]">
              New Match Found! 🎉
            </h3>
            <p className="mb-4 text-sm text-[var(--text-secondary)]">
              You matched with{" "}
              <span className="font-semibold text-[var(--accent-purple)]">{matchName}</span>
            </p>

            {/* Match percentage */}
            <div className="mb-4 rounded-lg bg-[var(--bg-tertiary)] p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[var(--text-secondary)]">
                  Compatibility
                </span>
                <span className="text-gradient-purple text-2xl font-bold">{matchPercentage}%</span>
              </div>
              <motion.div
                className="mt-2 h-2 rounded-full bg-[var(--bg-secondary)]"
                initial={{ width: 0 }}
              >
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-teal)]"
                  initial={{ width: "0%" }}
                  animate={{ width: `${matchPercentage}%` }}
                  transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
                />
              </motion.div>
            </div>

            {/* Action button */}
            {onView && (
              <motion.button
                onClick={onView}
                className="w-full rounded-lg bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-teal)] px-4 py-3 font-semibold text-white shadow-lg transition-all hover:shadow-xl"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                View Profile
              </motion.button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// ============================================================================
// NOTIFICATION BADGE (for nav items)
// ============================================================================

export interface NotificationBadgeProps {
  count: number;
  max?: number;
  pulse?: boolean;
  className?: string;
}

export const NotificationBadge: React.FC<NotificationBadgeProps> = ({
  count,
  max = 99,
  pulse = true,
  className,
}) => {
  const displayCount = count > max ? `${max}+` : count;

  if (count === 0) return null;

  return (
    <motion.div
      className={cn(
        "absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--error)] px-1.5 text-xs font-bold text-white",
        className
      )}
      initial={{ scale: 0 }}
      animate={{
        scale: pulse ? [1, 1.2, 1] : 1,
      }}
      transition={{
        duration: 0.5,
        scale: pulse
          ? {
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut",
            }
          : undefined,
      }}
    >
      {displayCount}
    </motion.div>
  );
};

// ============================================================================
// NOTIFICATION BELL (animated icon)
// ============================================================================

export interface NotificationBellProps {
  hasNotifications: boolean;
  count?: number;
  onClick?: () => void;
  className?: string;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({
  hasNotifications,
  count = 0,
  onClick,
  className,
}) => {
  return (
    <motion.button
      onClick={onClick}
      className={cn(
        "relative rounded-full p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]",
        className
      )}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <motion.div
        animate={
          hasNotifications
            ? {
                rotate: [0, -15, 15, -15, 15, 0],
              }
            : {}
        }
        transition={{
          duration: 0.5,
          repeat: hasNotifications ? Infinity : 0,
          repeatDelay: 3,
        }}
      >
        <Bell className="h-5 w-5" />
      </motion.div>
      {count > 0 && <NotificationBadge count={count} />}
    </motion.button>
  );
};
