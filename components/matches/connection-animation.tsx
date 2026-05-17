"use client";

/**
 * Connection Animation Component
 * Animated connecting line or pulse when "Request to Join" is clicked * Never a plain"Sent" toast - the action must feel meaningful
 */

import React from "react";
import { motion } from "framer-motion";

interface ConnectionAnimationProps {
  isVisible: boolean;
  onComplete?: () => void;
}

// Simple connection animation data (inline for demo)
const _connectionAnimationData = {
  v: "5.5.7",
  fr: 60,
  ip: 0,
  op: 120,
  w: 400,
  h: 400,
  nm: "Connection",
  ddd: 0,
  assets: [],
  layers: [],
};

export function ConnectionAnimation({ isVisible, onComplete }: ConnectionAnimationProps) {
  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      onAnimationComplete={onComplete}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
    >
      <div className="relative">
        {/* Pulsing circles */}
        <motion.div
          animate={{
            scale: [1, 1.5, 1],
            opacity: [0.5, 0, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500 to-teal-500 blur-2xl"
        />

        {/* Main content */}
        <div className="relative rounded-3xl border border-gray-800 bg-gray-900/90 p-12 text-center backdrop-blur-xl">
          {/* Animated connecting line */}
          <svg width="200" height="200" viewBox="0 0 200 200" className="mx-auto mb-6">
            {/* Left node (user) */}
            <motion.circle
              cx="50"
              cy="100"
              r="20"
              fill="url(#gradient1)"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5 }}
            />

            {/* Right node (match) */}
            <motion.circle
              cx="150"
              cy="100"
              r="20"
              fill="url(#gradient2)"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            />

            {/* Connecting line */}
            <motion.line
              x1="70"
              y1="100"
              x2="130"
              y2="100"
              stroke="url(#lineGradient)"
              strokeWidth="4"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1, delay: 0.4 }}
            />

            {/* Pulse effect on line */}
            <motion.circle
              r="8"
              fill="#fff"
              initial={{ cx: 70, cy: 100 }}
              animate={{ cx: 130, cy: 100 }}
              transition={{
                duration: 1,
                delay: 0.4,
                repeat: Infinity,
                repeatDelay: 0.5,
              }}
            />

            {/* Gradients */}
            <defs>
              <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8B5CF6" />
                <stop offset="100%" stopColor="#A78BFA" />
              </linearGradient>
              <linearGradient id="gradient2" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#14B8A6" />
                <stop offset="100%" stopColor="#5EEAD4" />
              </linearGradient>
              <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8B5CF6" />
                <stop offset="100%" stopColor="#14B8A6" />
              </linearGradient>
            </defs>
          </svg>

          {/* Text with typewriter effect */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
            <h3 className="mb-2 text-2xl font-bold text-white">Connection Sent! 🎉</h3>
            <p className="text-gray-400">Your match request is on its way...</p>
          </motion.div>

          {/* Success checkmark */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 1.5, type: "spring", stiffness: 200 }}
            className="mt-6"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-green-500 to-emerald-500 text-3xl">
              ✓
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

// Searching animation for when finding matches
export function SearchingAnimation() {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <motion.div
        animate={{
          rotate: 360,
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "linear",
        }}
        className="mb-6 h-16 w-16"
      >
        <div className="h-full w-full rounded-full border-4 border-gray-700 border-t-purple-500" />
      </motion.div>

      <motion.h3
        animate={{
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="mb-2 text-xl font-semibold text-white"
      >
        Finding your perfect teammates...
      </motion.h3>

      <p className="max-w-md text-center text-gray-400">
        Our AI is analyzing thousands of profiles to find the best matches for you
      </p>
    </div>
  );
}

// Success pulse animation
export function SuccessPulse() {
  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: [0, 1.2, 1] }}
      transition={{ duration: 0.5 }}
      className="fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2"
    >
      <motion.div
        animate={{
          scale: [1, 1.5, 1],
          opacity: [1, 0, 1],
        }}
        transition={{
          duration: 1,
          repeat: 2,
        }}
        className="flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-r from-green-500 to-emerald-500 text-6xl"
      >
        ✓
      </motion.div>
    </motion.div>
  );
}
