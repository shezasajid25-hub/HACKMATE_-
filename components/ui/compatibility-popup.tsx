"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Zap, TrendingUp, Users, Code } from "lucide-react";
import { cn } from "@/lib/utils";
import { modalBackdrop, modalContent } from "@/lib/animations";

// ============================================================================
// COMPATIBILITY POPUP COMPONENT
// ============================================================================

export interface CompatibilityData {
  userSkills: string[];
  partnerSkills: string[];
  matchPercentage: number;
  complementarySkills: string[];
  sharedSkills: string[];
}

export interface CompatibilityPopupProps {
  isOpen: boolean;
  onClose: () => void;
  data: CompatibilityData;
  userName?: string;
  partnerName?: string;
  className?: string;
}

export const CompatibilityPopup: React.FC<CompatibilityPopupProps> = ({
  isOpen,
  onClose,
  data,
  userName = "You",
  partnerName = "Partner",
  className,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            variants={modalBackdrop}
            initial="initial"
            animate="animate"
            exit="exit"
            onClick={onClose}
          />

          {/* Modal Content */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              className={cn(
                "glass-card-strong relative w-full max-w-2xl rounded-2xl p-6 shadow-2xl",
                className
              )}
              variants={modalContent}
              initial="initial"
              animate="animate"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 rounded-full p-2 text-[var(--text-tertiary)] transition-colors hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Header */}
              <div className="mb-6">
                <motion.div
                  className="mb-2 flex items-center gap-2"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <Zap className="h-6 w-6 text-[var(--accent-purple)]" />
                  <h2 className="text-gradient-purple text-2xl font-bold">
                    Compatibility Analysis
                  </h2>
                </motion.div>
                <motion.p
                  className="text-sm text-[var(--text-secondary)]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  See how your skills complement each other
                </motion.p>
              </div>

              {/* Match Percentage */}
              <motion.div
                className="mb-6 rounded-xl bg-gradient-to-br from-[var(--accent-purple)]/20 to-[var(--accent-teal)]/20 p-6 text-center"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3, type: "spring", damping: 15 }}
              >
                <motion.div
                  className="text-gradient-purple mb-2 text-6xl font-bold"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.4, type: "spring", damping: 10 }}
                >
                  {data.matchPercentage}%
                </motion.div>
                <p className="text-sm font-medium text-[var(--text-secondary)]">
                  Overall Compatibility
                </p>
              </motion.div>

              {/* Skills Breakdown */}
              <div className="space-y-4">
                {/* Complementary Skills */}
                {data.complementarySkills.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-[var(--accent-teal)]" />
                      <h3 className="font-semibold text-[var(--text-primary)]">Perfect Balance</h3>
                    </div>
                    <div className="rounded-lg bg-[var(--bg-tertiary)] p-4">
                      <p className="mb-3 text-sm text-[var(--text-secondary)]">
                        {userName} brings:{" "}
                        <span className="font-semibold text-[var(--accent-purple)]">
                          {data.userSkills.slice(0, 3).join(", ")}
                        </span>
                      </p>
                      <p className="text-sm text-[var(--text-secondary)]">
                        {partnerName} brings:{" "}
                        <span className="font-semibold text-[var(--accent-teal)]">
                          {data.partnerSkills.slice(0, 3).join(", ")}
                        </span>
                      </p>
                      <motion.div
                        className="mt-3 flex items-center gap-2 rounded-md bg-[var(--success)]/10 px-3 py-2"
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.7 }}
                      >
                        <Zap className="h-4 w-4 text-[var(--success)]" />
                        <span className="text-xs font-medium text-[var(--success)]">
                          Complementary skills create a well-rounded team!
                        </span>
                      </motion.div>
                    </div>
                  </motion.div>
                )}

                {/* Shared Skills */}
                {data.sharedSkills.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <Users className="h-5 w-5 text-[var(--accent-purple)]" />
                      <h3 className="font-semibold text-[var(--text-primary)]">Shared Expertise</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {data.sharedSkills.map((skill, index) => (
                        <motion.span
                          key={skill}
                          className="rounded-full bg-[var(--accent-purple)]/20 px-3 py-1 text-sm font-medium text-[var(--accent-purple)]"
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ delay: 0.7 + index * 0.05 }}
                        >
                          {skill}
                        </motion.span>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* All Skills */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 }}
                >
                  <div className="mb-2 flex items-center gap-2">
                    <Code className="h-5 w-5 text-[var(--text-secondary)]" />
                    <h3 className="font-semibold text-[var(--text-primary)]">Combined Skill Set</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-[var(--bg-tertiary)] p-3">
                      <p className="mb-2 text-xs font-medium text-[var(--text-tertiary)]">
                        {userName}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {data.userSkills.map((skill, index) => (
                          <motion.span
                            key={skill}
                            className="rounded-md bg-[var(--accent-purple)]/10 px-2 py-0.5 text-xs text-[var(--text-secondary)]"
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.8 + index * 0.03 }}
                          >
                            {skill}
                          </motion.span>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-lg bg-[var(--bg-tertiary)] p-3">
                      <p className="mb-2 text-xs font-medium text-[var(--text-tertiary)]">
                        {partnerName}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {data.partnerSkills.map((skill, index) => (
                          <motion.span
                            key={skill}
                            className="rounded-md bg-[var(--accent-teal)]/10 px-2 py-0.5 text-xs text-[var(--text-secondary)]"
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.8 + index * 0.03 }}
                          >
                            {skill}
                          </motion.span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Action Button */}
              <motion.button
                className="mt-6 w-full rounded-lg bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-teal)] px-6 py-3 font-semibold text-white shadow-lg transition-all hover:shadow-xl"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
                onClick={onClose}
              >
                Got it!
              </motion.button>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

// ============================================================================
// QUICK COMPATIBILITY CARD (inline version)
// ============================================================================

export interface QuickCompatibilityProps {
  matchPercentage: number;
  topSkills: string[];
  onClick?: () => void;
  className?: string;
}

export const QuickCompatibility: React.FC<QuickCompatibilityProps> = ({
  matchPercentage,
  topSkills,
  onClick,
  className,
}) => {
  return (
    <motion.div
      className={cn(
        "glass-card hover:glow-purple cursor-pointer rounded-lg p-4 transition-all",
        className
      )}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-[var(--text-tertiary)]">Compatibility</p>
          <p className="text-gradient-purple text-2xl font-bold">{matchPercentage}%</p>
        </div>
        <Zap className="h-8 w-8 text-[var(--accent-purple)]" />
      </div>
      <div className="mt-3 flex flex-wrap gap-1">
        {topSkills.slice(0, 3).map((skill) => (
          <span
            key={skill}
            className="rounded-full bg-[var(--accent-purple)]/10 px-2 py-0.5 text-xs text-[var(--text-secondary)]"
          >
            {skill}
          </span>
        ))}
      </div>
    </motion.div>
  );
};
