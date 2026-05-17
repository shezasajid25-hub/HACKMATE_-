"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Trophy, Users, Calendar, Code2, Rocket, ArrowRight } from "lucide-react";
import {
  GlassCard,
  GlassCardHeader,
  GlassCardTitle,
  GlassCardContent,
  StatCard,
  InteractiveGlassCard,
} from "@/components/ui/glass-card";
import { staggerContainer, fadeIn, fadeInUp } from "@/lib/animations";

export default function DashboardPage() {
  // Mock data for the dashboard
  const stats: Array<{
    title: string;
    value: string;
    change: string;
    trend: "up" | "down" | "neutral";
    icon: ReactNode;
  }> = [
    {
      title: "Total Hackathons",
      value: "12",
      change: "+2 this month",
      trend: "up",
      icon: <Trophy size={20} />,
    },
    {
      title: "Team Members",
      value: "5",
      change: "Active squad",
      trend: "neutral",
      icon: <Users size={20} />,
    },
    {
      title: "Upcoming Deadlines",
      value: "3",
      change: "Next in 2 days",
      trend: "down",
      icon: <Calendar size={20} />,
    },
    {
      title: "Projects Built",
      value: "8",
      change: "+1 last week",
      trend: "up",
      icon: <Rocket size={20} />,
    },
  ];

  return (
    <div className="min-h-screen pb-12">
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* 🤖 BRANDING SECTION: Floating Mascot */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-6 flex justify-center"
        >
          <div className="relative">
            {/* Subtle glow behind mascot */}
            <div className="absolute inset-0 rounded-full bg-[var(--accent-purple-glow)] opacity-20 blur-3xl" />
            <Image
              src="/Gemini_Generated_Image_r5hm0hr5hm0hr5hm-removebg-preview.webp"
              alt="HackMate Mascot"
              width={160}
              height={160}
              className="animate-float relative z-10"
              priority
            />
          </div>
        </motion.div>

        {/* WELCOME HEADER */}
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="mb-12 text-center"
        >
          <motion.h1
            variants={fadeInUp}
            className="mb-4 text-4xl font-bold tracking-tight md:text-5xl"
          >
            Welcome back, <span className="text-gradient-purple">Hacker</span>
          </motion.h1>
          <motion.p
            variants={fadeInUp}
            className="mx-auto max-w-2xl text-lg text-[var(--text-secondary)]"
          >
            Your command center for innovation. Track your progress, manage your team, and dominate
            the next hackathon.
          </motion.p>
        </motion.div>

        {/* STATS GRID */}
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="mb-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {stats?.map((stat, index) => (
            <motion.div key={index} variants={fadeInUp}>
              <StatCard {...stat} />
            </motion.div>
          ))}
        </motion.div>

        {/* MAIN CONTENT GRID */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Active Projects (Wider Column) */}
          <motion.div
            variants={fadeIn}
            initial="initial"
            animate="animate"
            className="space-y-6 lg:col-span-2"
          >
            <GlassCard neonBorder glow="purple">
              <GlassCardHeader className="flex flex-row items-center justify-between">
                <div>
                  <GlassCardTitle>Active Projects</GlassCardTitle>
                  <p className="text-sm text-[var(--text-tertiary)]">
                    Ongoing builds and collaborations
                  </p>
                </div>
                <Code2 className="text-[var(--accent-purple)]" />
              </GlassCardHeader>
              <GlassCardContent className="space-y-4">
                {[1, 2]?.map((i) => (
                  <div
                    key={i}
                    className="group flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-tertiary)]/50 p-4 transition-colors hover:border-[var(--accent-teal)]"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded border border-[var(--border-default)] bg-[var(--bg-primary)]">
                        <Rocket size={20} className="text-[var(--accent-teal)]" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-[var(--text-primary)]">
                          Project Nebula-0{i}
                        </h4>
                        <p className="text-xs text-[var(--text-tertiary)]">
                          Last commit: 2 hours ago
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      size={18}
                      className="text-[var(--text-tertiary)] transition-all group-hover:translate-x-1 group-hover:text-[var(--accent-teal)]"
                    />
                  </div>
                ))}
              </GlassCardContent>
            </GlassCard>
          </motion.div>

          {/* Quick Actions (Sidebar Column) */}
          <motion.div variants={fadeIn} initial="initial" animate="animate" className="space-y-6">
            <h3 className="px-2 text-xl font-bold">Quick Actions</h3>
            <div className="grid grid-cols-1 gap-4">
              <InteractiveGlassCard onClick={() => {}} glow="teal" className="p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-md bg-[var(--accent-teal)]/20 p-2 text-[var(--accent-teal)]">
                    <Users size={18} />
                  </div>
                  <span className="font-medium">Find Teammates</span>
                </div>
              </InteractiveGlassCard>

              <InteractiveGlassCard onClick={() => {}} glow="purple" className="p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-md bg-[var(--accent-purple)]/20 p-2 text-[var(--accent-purple)]">
                    <Trophy size={18} />
                  </div>
                  <span className="font-medium">Register Hackathon</span>
                </div>
              </InteractiveGlassCard>
            </div>

            {/* Upcoming Event Feature */}
            <GlassCard variant="subtle" className="border-dashed p-4">
              <p className="mb-2 text-xs font-bold tracking-widest text-[var(--accent-pink)] uppercase">
                Next Event
              </p>
              <h4 className="font-bold">Global AI Challenge</h4>
              <p className="mb-4 text-sm text-[var(--text-secondary)]">Starts in 48:12:05</p>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-primary)]">
                <div className="h-full w-[65%] bg-[var(--accent-pink)]" />
              </div>
            </GlassCard>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
