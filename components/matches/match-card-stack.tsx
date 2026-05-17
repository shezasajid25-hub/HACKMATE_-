"use client";

/**
 * Match Card Stack Component
 * Tinder-style swipeable profile cards with "Request to Join" action
 * Includes connection animations and compatibility popup
 */

import React, { useState } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import type { PanInfo } from "framer-motion";
import { SkillSpiderChart } from "./skill-spider-chart";

interface MatchProfile {
  id: string;
  name: string;
  avatar?: string | null;
  bio?: string | null;
  location?: string | null;
  score: number;
  confidence: "high" | "medium" | "low";
  skills: Array<{ skillName: string; proficiency: string; yearsOfExp?: number | null }>;
  interests: string[];
  explanation: string[];
  breakdown: {
    vectorSimilarity: number;
    skillComplementarity: number;
    experienceBalance: number;
    locationProximity: number;
  };
}

interface MatchCardStackProps {
  matches: MatchProfile[];
  onLike: (matchId: string) => void;
  onPass: (matchId: string) => void;
  currentUserSkills: Array<{ skillName: string; proficiency: string }>;
  className?: string;
}

export function MatchCardStack({
  matches,
  onLike,
  onPass,
  currentUserSkills,
  className = "",
}: MatchCardStackProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showCompatibility, setShowCompatibility] = useState(false);
  const [exitDirection, setExitDirection] = useState<"left" | "right" | null>(null);

  const currentMatch = matches[currentIndex];

  const handleSwipe = (direction: "left" | "right") => {
    setExitDirection(direction);

    setTimeout(() => {
      if (direction === "right") {
        onLike(currentMatch.id);
      } else {
        onPass(currentMatch.id);
      }

      setCurrentIndex((prev) => prev + 1);
      setExitDirection(null);
      setShowCompatibility(false);
    }, 300);
  };

  if (!currentMatch) {
    return (
      <div className={`flex min-h-[600px] items-center justify-center ${className}`}>
        <div className="text-center">
          <div className="mb-4 text-6xl">🎉</div>
          <h3 className="mb-2 text-2xl font-bold text-white">You&apos;ve seen all matches!</h3>
          <p className="text-gray-400">Check back later for new potential teammates</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      {/* Background glow */}
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-purple-500/10 to-teal-500/10 blur-3xl" />

      <div className="relative">
        {/* Card stack preview (show next 2 cards behind) */}
        {matches.slice(currentIndex + 1, currentIndex + 3).map((match, index) => (
          <div
            key={match.id}
            className="absolute inset-0 rounded-3xl border border-gray-700 bg-gray-800/30 backdrop-blur-sm"
            style={{
              transform: `scale(${1 - (index + 1) * 0.05}) translateY(${(index + 1) * 20}px)`,
              zIndex: -index - 1,
              opacity: 1 - (index + 1) * 0.3,
            }}
          />
        ))}

        {/* Main card */}
        <MatchCard
          match={currentMatch}
          onSwipe={handleSwipe}
          exitDirection={exitDirection}
          showCompatibility={showCompatibility}
          currentUserSkills={currentUserSkills}
        />

        {/* Action buttons */}
        <div className="mt-8 flex items-center justify-center gap-6">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleSwipe("left")}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-red-500 to-pink-500 text-2xl text-white shadow-lg shadow-red-500/50 transition-shadow hover:shadow-red-500/70"
          >
            ✕
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowCompatibility(!showCompatibility)}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 text-xl text-white shadow-lg shadow-blue-500/50 transition-shadow hover:shadow-blue-500/70"
          >
            ℹ️
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleSwipe("right")}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-emerald-500 text-2xl text-white shadow-lg shadow-green-500/50 transition-shadow hover:shadow-green-500/70"
          >
            ♥
          </motion.button>
        </div>

        {/* Progress indicator */}
        <div className="mt-6 flex items-center justify-center gap-2">
          {matches.map((_, index) => (
            <div
              key={index}
              className={`h-1 rounded-full transition-all duration-300 ${
                index < currentIndex
                  ? "w-8 bg-green-500"
                  : index === currentIndex
                    ? "w-12 bg-purple-500"
                    : "w-6 bg-gray-700"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

interface MatchCardProps {
  match: MatchProfile;
  onSwipe: (direction: "left" | "right") => void;
  exitDirection: "left" | "right" | null;
  showCompatibility: boolean;
  currentUserSkills: Array<{ skillName: string; proficiency: string }>;
}

function MatchCard({
  match,
  onSwipe,
  exitDirection,
  showCompatibility,
  currentUserSkills,
}: MatchCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 100) {
      onSwipe(info.offset.x > 0 ? "right" : "left");
    }
  };

  const percentage = Math.round(match.score * 100);

  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      style={{ x, rotate, opacity }}
      onDragEnd={handleDragEnd}
      animate={
        exitDirection
          ? {
              x: exitDirection === "right" ? 1000 : -1000,
              opacity: 0,
              transition: { duration: 0.3 },
            }
          : {}
      }
      className="relative cursor-grab active:cursor-grabbing"
    >
      {/* Glassmorphism card */}
      <div className="relative overflow-hidden rounded-3xl border border-gray-800 bg-gray-900/70 shadow-2xl backdrop-blur-xl">
        {/* Header with avatar and basic info */}
        <div className="relative h-64 bg-gradient-to-br from-purple-600/20 to-teal-600/20">
          {match.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={match.avatar} alt={match.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-8xl">👤</div>
          )}

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent" />

          {/* Match percentage badge */}
          <div className="absolute top-4 right-4">
            <div className="rounded-full bg-gradient-to-r from-purple-500 to-teal-500 px-4 py-2 shadow-lg">
              <span className="text-lg font-bold text-white">{percentage}% Match</span>
            </div>
          </div>

          {/* Confidence indicator */}
          <div className="absolute top-4 left-4">
            <div
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                match.confidence === "high"
                  ? "bg-green-500/90"
                  : match.confidence === "medium"
                    ? "bg-yellow-500/90"
                    : "bg-red-500/90"
              } text-white`}
            >
              {match.confidence.toUpperCase()} CONFIDENCE
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-4 flex items-start justify-between">
            <div>
              <h2 className="mb-1 text-2xl font-bold text-white">{match.name}</h2>
              {match.location && (
                <p className="flex items-center gap-1 text-gray-400">
                  <span>📍</span> {match.location}
                </p>
              )}
            </div>
          </div>

          {match.bio && <p className="mb-4 line-clamp-3 text-gray-300">{match.bio}</p>}

          {/* Skills */}
          <div className="mb-4">
            <h3 className="mb-2 text-sm font-semibold text-gray-400">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {match.skills.slice(0, 6).map((skill, index) => (
                <span
                  key={index}
                  className="rounded-full border border-purple-500/30 bg-purple-500/20 px-3 py-1 text-sm text-purple-300"
                >
                  {skill.skillName}
                </span>
              ))}
              {match.skills.length > 6 && (
                <span className="rounded-full bg-gray-700/50 px-3 py-1 text-sm text-gray-400">
                  +{match.skills.length - 6} more
                </span>
              )}
            </div>
          </div>

          {/* Interests */}
          {match.interests.length > 0 && (
            <div className="mb-4">
              <h3 className="mb-2 text-sm font-semibold text-gray-400">Interests</h3>
              <div className="flex flex-wrap gap-2">
                {match.interests.slice(0, 4).map((interest, index) => (
                  <span
                    key={index}
                    className="rounded-full border border-teal-500/30 bg-teal-500/20 px-3 py-1 text-sm text-teal-300"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Match explanations */}
          <div className="mb-4">
            <h3 className="mb-2 text-sm font-semibold text-gray-400">Why you match</h3>
            <div className="space-y-2">
              {match.explanation.slice(0, 3).map((exp, index) => (
                <div key={index} className="flex items-start gap-2 text-sm text-gray-300">
                  <span className="mt-0.5 text-green-400">✓</span>
                  <span>{exp}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Compatibility details (expandable) */}
          {showCompatibility && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 border-t border-gray-800 pt-4"
            >
              <SkillSpiderChart
                userSkills={currentUserSkills}
                matchSkills={match.skills}
                className="mb-4"
              />

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-gray-800/50 p-3">
                  <div className="mb-1 text-xs text-gray-400">Vector Similarity</div>
                  <div className="text-lg font-bold text-purple-400">
                    {Math.round(match.breakdown.vectorSimilarity * 100)}%
                  </div>
                </div>
                <div className="rounded-lg bg-gray-800/50 p-3">
                  <div className="mb-1 text-xs text-gray-400">Skill Match</div>
                  <div className="text-lg font-bold text-teal-400">
                    {Math.round(match.breakdown.skillComplementarity * 100)}%
                  </div>
                </div>
                <div className="rounded-lg bg-gray-800/50 p-3">
                  <div className="mb-1 text-xs text-gray-400">Experience</div>
                  <div className="text-lg font-bold text-blue-400">
                    {Math.round(match.breakdown.experienceBalance * 100)}%
                  </div>
                </div>
                <div className="rounded-lg bg-gray-800/50 p-3">
                  <div className="mb-1 text-xs text-gray-400">Location</div>
                  <div className="text-lg font-bold text-green-400">
                    {Math.round(match.breakdown.locationProximity * 100)}%
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Swipe indicators */}
      <motion.div
        className="absolute top-1/2 left-8 -translate-y-1/2 text-6xl"
        style={{ opacity: useTransform(x, [0, 100], [0, 1]) }}
      >
        ❤️
      </motion.div>
      <motion.div
        className="absolute top-1/2 right-8 -translate-y-1/2 text-6xl"
        style={{ opacity: useTransform(x, [-100, 0], [1, 0]) }}
      >
        ✕
      </motion.div>
    </motion.div>
  );
}
