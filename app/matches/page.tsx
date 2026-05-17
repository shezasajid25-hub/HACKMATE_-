"use client";

/**
 * AI Match Dashboard Page
 * Main matching interface with all visual components
 * - Match Radar with circular progress bars
 * - Skill Spider Chart
 * - Card-Stack UI (Tinder-style swipeable cards)
 * - Connection animations
 * - Glassmorphism design
 */

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { MatchRadar } from "@/components/matches/match-radar";
import { MatchCardStack } from "@/components/matches/match-card-stack";
import { CompatibilityPopup } from "@/components/matches/compatibility-popup";
import { ConnectionAnimation, SearchingAnimation } from "@/components/matches/connection-animation";

interface Match {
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

export default function MatchesPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"radar" | "cards">("cards");
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [showConnectionAnimation, setShowConnectionAnimation] = useState(false);
  const [currentUserSkills, setCurrentUserSkills] = useState<
    Array<{ skillName: string; proficiency: string }>
  >([]);

  // ✅ FIXED: Moved fetchMatches above useEffect so it's declared before use
  const fetchMatches = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/matches?refresh=true");
      const data = await response.json();

      if (data.success) {
        interface RawMatch {
          userId?: string;
          user?: {
            name?: string;
            avatar?: string | null;
            bio?: string | null;
            location?: string | null;
            skills?: Array<{ skillName: string; proficiency?: string }>;
            interests?: string[];
          };
          totalScore?: number;
          confidence?: "high" | "medium" | "low";
          explanation?: string[];
          breakdown?: {
            vectorSimilarity?: number;
            skillComplementarity?: number;
            experienceBalance?: number;
            locationProximity?: number;
          };
        }

        const formattedMatches = (data.data ?? []) as RawMatch[];
        setMatches(
          formattedMatches.map((match) => ({
            id: match?.userId ?? "",
            name: match?.user?.name || "Anonymous",
            avatar: match?.user?.avatar,
            bio: match?.user?.bio,
            location: match?.user?.location,
            score: match?.totalScore ?? 0,
            confidence: match?.confidence || "medium",
            skills:
              match?.user?.skills?.map((skill) => ({
                skillName: skill.skillName,
                proficiency: skill.proficiency || "Unknown",
                yearsOfExp: null,
              })) || [],
            interests: match?.user?.interests || [],
            explanation: match?.explanation || [],
            breakdown: {
              vectorSimilarity: match?.breakdown?.vectorSimilarity ?? 0,
              skillComplementarity: match?.breakdown?.skillComplementarity ?? 0,
              experienceBalance: match?.breakdown?.experienceBalance ?? 0,
              locationProximity: match?.breakdown?.locationProximity ?? 0,
            },
          }))
        );

        // Get current user skills (you'd fetch this from your user context/API)
        // For now, using mock data
        setCurrentUserSkills([
          { skillName: "React", proficiency: "ADVANCED" },
          { skillName: "TypeScript", proficiency: "ADVANCED" },
          { skillName: "Node.js", proficiency: "INTERMEDIATE" },
        ]);
      }
    } catch (error) {
      console.error("Error fetching matches:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // ✅ FIXED: useEffect now comes after fetchMatches declaration, with it in the dependency array
  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  const handleLike = async (matchId: string) => {
    try {
      setShowConnectionAnimation(true);

      const response = await fetch("/api/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matchedUserId: matchId,
          action: "like",
        }),
      });

      const data = await response.json();

      setTimeout(() => {
        setShowConnectionAnimation(false);

        if (data.data?.mutualMatch) {
          // Show success animation for mutual match
          alert("🎉 It's a match! You can now start collaborating!");
        }
      }, 2000);
    } catch (error) {
      console.error("Error liking match:", error);
      setShowConnectionAnimation(false);
    }
  };

  const handlePass = async (matchId: string) => {
    try {
      await fetch("/api/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matchedUserId: matchId,
          action: "pass",
        }),
      });
    } catch (error) {
      console.error("Error passing match:", error);
    }
  };

  const handleSelectMatch = (matchId: string) => {
    const match = matches.find((m) => m.id === matchId);
    if (match) {
      setSelectedMatch(match);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900">
        <SearchingAnimation />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900">
      {/* Header */}
      <div className="sticky top-0 z-40 border-b border-gray-800 bg-gray-900/50 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="flex items-center gap-3 text-3xl font-bold text-white">
                <span className="text-4xl">🤖</span>
                AI Match Dashboard
              </h1>
              <p className="mt-1 text-gray-400">Find your perfect hackathon teammates</p>
            </div>

            {/* View mode toggle */}
            <div className="flex items-center gap-2 rounded-full bg-gray-800/50 p-1">
              <button
                onClick={() => setViewMode("cards")}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
                  viewMode === "cards"
                    ? "bg-gradient-to-r from-purple-500 to-teal-500 text-white"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                🃏 Cards
              </button>
              <button
                onClick={() => setViewMode("radar")}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
                  viewMode === "radar"
                    ? "bg-gradient-to-r from-purple-500 to-teal-500 text-white"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                🎯 Radar
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {viewMode === "cards" ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <MatchCardStack
              matches={matches}
              onLike={handleLike}
              onPass={handlePass}
              currentUserSkills={currentUserSkills}
              className="mx-auto max-w-2xl"
            />
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <MatchRadar
              matches={matches.map((m) => ({
                id: m.id,
                name: m.name,
                avatar: m.avatar,
                score: m.score,
                confidence: m.confidence,
              }))}
              onSelectMatch={handleSelectMatch}
            />
          </motion.div>
        )}

        {/* Stats section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3"
        >
          <div className="rounded-2xl border border-gray-800 bg-gray-900/50 p-6 backdrop-blur-md">
            <div className="mb-2 text-sm text-gray-400">Total Matches</div>
            <div className="text-3xl font-bold text-white">{matches.length}</div>
          </div>
          <div className="rounded-2xl border border-gray-800 bg-gray-900/50 p-6 backdrop-blur-md">
            <div className="mb-2 text-sm text-gray-400">High Confidence</div>
            <div className="text-3xl font-bold text-green-400">
              {matches.filter((m) => m.confidence === "high").length}
            </div>
          </div>
          <div className="rounded-2xl border border-gray-800 bg-gray-900/50 p-6 backdrop-blur-md">
            <div className="mb-2 text-sm text-gray-400">Avg Match Score</div>
            <div className="text-3xl font-bold text-purple-400">
              {matches.length > 0
                ? Math.round((matches.reduce((sum, m) => sum + m.score, 0) / matches.length) * 100)
                : 0}
              %
            </div>
          </div>
        </motion.div>
      </div>

      {/* Connection animation */}
      <ConnectionAnimation
        isVisible={showConnectionAnimation}
        onComplete={() => setShowConnectionAnimation(false)}
      />

      {/* Compatibility popup */}
      {selectedMatch && (
        <CompatibilityPopup
          isOpen={!!selectedMatch}
          onClose={() => setSelectedMatch(null)}
          userName="You"
          matchName={selectedMatch.name}
          userSkills={currentUserSkills.map((s) => s.skillName)}
          matchSkills={selectedMatch.skills.map((s) => s.skillName)}
          sharedSkills={currentUserSkills
            .map((s) => s.skillName)
            .filter((skill) => selectedMatch.skills.some((ms) => ms.skillName === skill))}
          compatibilityScore={selectedMatch.score}
          breakdown={selectedMatch.breakdown}
        />
      )}
    </div>
  );
}
