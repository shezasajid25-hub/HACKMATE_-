"use client";

/**
 * Skill Spider Chart Component
 * Radar chart comparing user skills to team needs
 * Matching skills shown in green
 */

import React from "react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { motion } from "framer-motion";

interface SkillData {
  skill: string;
  userLevel: number;
  matchLevel: number;
  fullMark: number;
}

interface SkillSpiderChartProps {
  userSkills: Array<{ skillName: string; proficiency: string }>;
  matchSkills: Array<{ skillName: string; proficiency: string }>;
  className?: string;
}

const PROFICIENCY_VALUES = {
  BEGINNER: 1,
  INTERMEDIATE: 2,
  ADVANCED: 3,
  EXPERT: 4,
};

export function SkillSpiderChart({
  userSkills,
  matchSkills,
  className = "",
}: SkillSpiderChartProps) {
  // Combine all unique skills
  const allSkills = new Set<string>();
  userSkills.forEach((s) => allSkills.add(s.skillName));
  matchSkills.forEach((s) => allSkills.add(s.skillName));

  // Create data for radar chart
  const data: SkillData[] = Array.from(allSkills)
    .map((skill) => {
      const userSkill = userSkills.find((s) => s.skillName === skill);
      const matchSkill = matchSkills.find((s) => s.skillName === skill);

      return {
        skill: skill.length > 15 ? skill.substring(0, 12) + "..." : skill,
        userLevel: userSkill
          ? PROFICIENCY_VALUES[userSkill.proficiency as keyof typeof PROFICIENCY_VALUES]
          : 0,
        matchLevel: matchSkill
          ? PROFICIENCY_VALUES[matchSkill.proficiency as keyof typeof PROFICIENCY_VALUES]
          : 0,
        fullMark: 4,
      };
    })
    .slice(0, 8); // Limit to 8 skills for readability

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className={`relative ${className}`}
    >
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-500/10 to-teal-500/10 blur-xl" />
      <div className="relative rounded-2xl border border-gray-800 bg-gray-900/50 p-6 backdrop-blur-md">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
          <span className="text-2xl">🕸️</span>
          Skill Compatibility
        </h3>

        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={data}>
            <PolarGrid stroke="#374151" />
            <PolarAngleAxis dataKey="skill" tick={{ fill: "#9CA3AF", fontSize: 12 }} />
            <PolarRadiusAxis angle={90} domain={[0, 4]} tick={{ fill: "#9CA3AF" }} />
            <Radar
              name="Your Skills"
              dataKey="userLevel"
              stroke="#8B5CF6"
              fill="#8B5CF6"
              fillOpacity={0.6}
              strokeWidth={2}
            />
            <Radar
              name="Match Skills"
              dataKey="matchLevel"
              stroke="#14B8A6"
              fill="#14B8A6"
              fillOpacity={0.6}
              strokeWidth={2}
            />
            <Legend wrapperStyle={{ paddingTop: "20px" }} iconType="circle" />
          </RadarChart>
        </ResponsiveContainer>

        <div className="mt-4 flex items-center justify-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-purple-500" />
            <span className="text-gray-400">Your Skills</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-teal-500" />
            <span className="text-gray-400">Match Skills</span>
          </div>
        </div>

        {/* Skill overlap indicator */}
        <div className="mt-4 border-t border-gray-800 pt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-400">Skill Overlap</span>
            <span className="font-semibold text-green-400">
              {Math.round(
                (data.filter((d) => d.userLevel > 0 && d.matchLevel > 0).length / data.length) * 100
              )}
              %
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
