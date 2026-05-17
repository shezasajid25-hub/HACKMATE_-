"use client";

/**
 * Match Radar Component
 * Circular progress bars showing match % per candidate
 * No plain lists - visual representation only
 */

import React from "react";
import { motion } from "framer-motion";

interface MatchCandidate {
  id: string;
  name: string;
  avatar?: string | null;
  score: number;
  confidence: "high" | "medium" | "low";
}

interface MatchRadarProps {
  matches: MatchCandidate[];
  onSelectMatch?: (matchId: string) => void;
  className?: string;
}

const CONFIDENCE_COLORS = {
  high: "from-green-500 to-emerald-500",
  medium: "from-yellow-500 to-orange-500",
  low: "from-red-500 to-pink-500",
};

const CONFIDENCE_GLOW = {
  high: "shadow-green-500/50",
  medium: "shadow-yellow-500/50",
  low: "shadow-red-500/50",
};

export function MatchRadar({ matches, onSelectMatch, className = "" }: MatchRadarProps) {
  return (
    <div className={`relative ${className}`}>
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-purple-500/5 to-teal-500/5 blur-2xl" />

      <div className="relative rounded-3xl border border-gray-800 bg-gray-900/50 p-8 backdrop-blur-md">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="flex items-center gap-3 text-2xl font-bold text-white">
            <span className="text-3xl">🎯</span>
            Match Radar
          </h2>
          <div className="text-sm text-gray-400">{matches.length} potential matches</div>
        </div>

        {/* Circular progress grid */}
        <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
          {matches.map((match, index) => {
            const percentage = Math.round(match.score * 100);
            const circumference = 2 * Math.PI * 45; // radius = 45
            const strokeDashoffset = circumference - (percentage / 100) * circumference;

            return (
              <motion.div
                key={match.id}
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.1,
                  type: "spring",
                  stiffness: 100,
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onSelectMatch?.(match.id)}
                className="group cursor-pointer"
              >
                <div className="relative">
                  {/* Glow effect */}
                  <div
                    className={`absolute inset-0 rounded-full opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-100 ${CONFIDENCE_GLOW[match.confidence]}`}
                  />

                  {/* Card container */}
                  <div className="relative rounded-2xl border border-gray-700 bg-gray-800/50 p-4 backdrop-blur-sm transition-all duration-300 hover:border-purple-500/50">
                    {/* Circular progress */}
                    <div className="relative mx-auto mb-3 h-24 w-24">
                      <svg className="h-24 w-24 -rotate-90 transform">
                        {/* Background circle */}
                        <circle
                          cx="48"
                          cy="48"
                          r="45"
                          stroke="currentColor"
                          strokeWidth="6"
                          fill="none"
                          className="text-gray-700"
                        />
                        {/* Progress circle */}
                        <motion.circle
                          cx="48"
                          cy="48"
                          r="45"
                          stroke="url(#gradient)"
                          strokeWidth="6"
                          fill="none"
                          strokeLinecap="round"
                          initial={{ strokeDashoffset: circumference }}
                          animate={{ strokeDashoffset }}
                          transition={{ duration: 1, delay: index * 0.1 }}
                          style={{
                            strokeDasharray: circumference,
                          }}
                        />
                        {/* Gradient definition */}
                        <defs>
                          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop
                              offset="0%"
                              className={`${CONFIDENCE_COLORS[match.confidence].split(" ")[0].replace("from-", "text-")}`}
                              stopColor="currentColor"
                            />
                            <stop
                              offset="100%"
                              className={`${CONFIDENCE_COLORS[match.confidence].split(" ")[1].replace("to-", "text-")}`}
                              stopColor="currentColor"
                            />
                          </linearGradient>
                        </defs>
                      </svg>

                      {/* Avatar or percentage in center */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        {match.avatar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={match.avatar}
                            alt={match.name}
                            className="h-16 w-16 rounded-full border-2 border-gray-700 object-cover"
                          />
                        ) : (
                          <div className="text-center">
                            <div className="text-2xl font-bold text-white">{percentage}%</div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Name and confidence */}
                    <div className="text-center">
                      <h3 className="mb-1 truncate text-sm font-semibold text-white">
                        {match.name}
                      </h3>
                      <div className="flex items-center justify-center gap-1">
                        <div
                          className={`h-2 w-2 rounded-full bg-gradient-to-r ${CONFIDENCE_COLORS[match.confidence]}`}
                        />
                        <span className="text-xs text-gray-400 capitalize">{match.confidence}</span>
                      </div>
                    </div>

                    {/* Match percentage badge */}
                    <div className="mt-2 text-center">
                      <span
                        className={`inline-block rounded-full bg-gradient-to-r px-3 py-1 text-xs font-semibold ${CONFIDENCE_COLORS[match.confidence]} text-white`}
                      >
                        {percentage}% Match
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Empty state */}
        {matches.length === 0 && (
          <div className="py-12 text-center">
            <div className="mb-4 text-6xl">🔍</div>
            <h3 className="mb-2 text-xl font-semibold text-white">No matches yet</h3>
            <p className="text-gray-400">We&apos;re searching for your perfect teammates...</p>
          </div>
        )}
      </div>
    </div>
  );
}
