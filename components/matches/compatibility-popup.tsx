"use client";

/**
 * Compatibility Popup Card Component
 * Shows detailed compatibility breakdown on teammate click
 * Example: "You bring: Data Viz · They bring: API Dev → Perfect Balance!"
 */

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

interface CompatibilityPopupProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  matchName: string;
  userSkills: string[];
  matchSkills: string[];
  sharedSkills: string[];
  compatibilityScore: number;
  breakdown: {
    vectorSimilarity: number;
    skillComplementarity: number;
    experienceBalance: number;
    locationProximity: number;
  };
}

export function CompatibilityPopup({
  isOpen,
  onClose,
  userName,
  matchName,
  userSkills,
  matchSkills,
  sharedSkills,
  compatibilityScore,
  breakdown,
}: CompatibilityPopupProps) {
  // Find unique skills
  const userUniqueSkills = userSkills.filter((s) => !sharedSkills.includes(s));
  const matchUniqueSkills = matchSkills.filter((s) => !sharedSkills.includes(s));

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />

          {/* Popup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={onClose}
          >
            <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-2xl">
              {/* Glow effect */}
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-purple-500/30 to-teal-500/30 blur-2xl" />

              {/* Card */}
              <div className="relative rounded-3xl border border-gray-800 bg-gray-900/95 p-8 shadow-2xl backdrop-blur-xl">
                {/* Close button */}
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-gray-800 text-gray-400 transition-colors hover:bg-gray-700 hover:text-white"
                >
                  ✕
                </button>

                {/* Header */}
                <div className="mb-8 text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring" }}
                    className="mb-4 inline-block"
                  >
                    <div className="text-6xl">🤝</div>
                  </motion.div>
                  <h2 className="mb-2 text-3xl font-bold text-white">Compatibility Analysis</h2>
                  <p className="text-gray-400">
                    {userName} × {matchName}
                  </p>
                </div>

                {/* Overall score */}
                <div className="mb-8">
                  <div className="relative h-4 overflow-hidden rounded-full bg-gray-800">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${compatibilityScore * 100}%` }}
                      transition={{ duration: 1, delay: 0.3 }}
                      className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-purple-500 to-teal-500"
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-sm text-gray-400">Overall Match</span>
                    <span className="bg-gradient-to-r from-purple-400 to-teal-400 bg-clip-text text-2xl font-bold text-transparent">
                      {Math.round(compatibilityScore * 100)}%
                    </span>
                  </div>
                </div>

                {/* Skill breakdown */}
                <div className="mb-8">
                  <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
                    <span>💡</span>
                    Skill Synergy
                  </h3>

                  {/* What you bring */}
                  <div className="mb-4 rounded-xl border border-purple-500/30 bg-purple-500/10 p-4">
                    <div className="mb-2 text-sm font-semibold text-purple-400">You bring:</div>
                    <div className="flex flex-wrap gap-2">
                      {userUniqueSkills.slice(0, 5).map((skill, index) => (
                        <motion.span
                          key={index}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.4 + index * 0.1 }}
                          className="rounded-full bg-purple-500/20 px-3 py-1 text-sm text-purple-300"
                        >
                          {skill}
                        </motion.span>
                      ))}
                    </div>
                  </div>

                  {/* Arrow */}
                  <div className="my-2 flex justify-center">
                    <div className="text-2xl text-gray-600">↕️</div>
                  </div>

                  {/* What they bring */}
                  <div className="mb-4 rounded-xl border border-teal-500/30 bg-teal-500/10 p-4">
                    <div className="mb-2 text-sm font-semibold text-teal-400">They bring:</div>
                    <div className="flex flex-wrap gap-2">
                      {matchUniqueSkills.slice(0, 5).map((skill, index) => (
                        <motion.span
                          key={index}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.4 + index * 0.1 }}
                          className="rounded-full bg-teal-500/20 px-3 py-1 text-sm text-teal-300"
                        >
                          {skill}
                        </motion.span>
                      ))}
                    </div>
                  </div>

                  {/* Shared skills */}
                  {sharedSkills.length > 0 && (
                    <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4">
                      <div className="mb-2 text-sm font-semibold text-green-400">
                        Shared expertise:
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {sharedSkills.slice(0, 5).map((skill, index) => (
                          <motion.span
                            key={index}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.6 + index * 0.1 }}
                            className="rounded-full bg-green-500/20 px-3 py-1 text-sm text-green-300"
                          >
                            {skill}
                          </motion.span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Result message */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                  className="rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-500/20 to-teal-500/20 p-6 text-center"
                >
                  <div className="mb-2 text-2xl font-bold text-white">
                    {compatibilityScore >= 0.75
                      ? "🎯 Perfect Balance!"
                      : compatibilityScore >= 0.5
                        ? "✨ Great Synergy!"
                        : "💪 Good Potential!"}
                  </div>
                  <p className="text-gray-300">
                    {userUniqueSkills.slice(0, 2).join(", ")} +{" "}
                    {matchUniqueSkills.slice(0, 2).join(", ")} =
                    <span className="bg-gradient-to-r from-purple-400 to-teal-400 bg-clip-text font-semibold text-transparent">
                      {" "}
                      Powerful Team
                    </span>
                  </p>
                </motion.div>

                {/* Detailed breakdown */}
                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-gray-800/50 p-3 text-center">
                    <div className="mb-1 text-xs text-gray-400">Profile Match</div>
                    <div className="text-xl font-bold text-purple-400">
                      {Math.round(breakdown.vectorSimilarity * 100)}%
                    </div>
                  </div>
                  <div className="rounded-xl bg-gray-800/50 p-3 text-center">
                    <div className="mb-1 text-xs text-gray-400">Skill Complement</div>
                    <div className="text-xl font-bold text-teal-400">
                      {Math.round(breakdown.skillComplementarity * 100)}%
                    </div>
                  </div>
                  <div className="rounded-xl bg-gray-800/50 p-3 text-center">
                    <div className="mb-1 text-xs text-gray-400">Experience</div>
                    <div className="text-xl font-bold text-blue-400">
                      {Math.round(breakdown.experienceBalance * 100)}%
                    </div>
                  </div>
                  <div className="rounded-xl bg-gray-800/50 p-3 text-center">
                    <div className="mb-1 text-xs text-gray-400">Location</div>
                    <div className="text-xl font-bold text-green-400">
                      {Math.round(breakdown.locationProximity * 100)}%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
