"use client";

import React from "react";
import { motion } from "framer-motion";
import { Sparkles, Users, Code, Heart, Star, TrendingUp } from "lucide-react";

// Import all our components
import {
  GlassCard,
  GlassCardHeader,
  GlassCardTitle,
  GlassCardDescription,
  GlassCardContent,
  InteractiveGlassCard,
  StatCard,
} from "@/components/ui/glass-card";
import { ThemeToggle, CompactThemeToggle, LabeledThemeToggle } from "@/components/ui/theme-toggle";
import {
  Typewriter,
  GradientTypewriter,
  AISuggestion,
  TypingIndicator,
} from "@/components/ui/typewriter";
import {
  ConnectionAnimation,
  SuccessConnection,
  TeamFormation,
} from "@/components/ui/connection-animation";
import { CompatibilityPopup, QuickCompatibility } from "@/components/ui/compatibility-popup";
import {
  SearchingAnimation,
  ConnectingNetworkAnimation,
  SuccessCheckmarkAnimation,
  LoadingSpinner,
  CelebrationAnimation,
} from "@/components/ui/lottie-animation";
import {
  PulseNotification,
  NewMatchNotification,
  NotificationBell,
} from "@/components/ui/pulse-notification";
import { staggerContainer, staggerItem, fadeIn } from "@/lib/animations";

export default function DesignSystemPage() {
  const [showConnection, setShowConnection] = React.useState(false);
  const [showSuccess, setShowSuccess] = React.useState(false);
  const [showTeamFormation, setShowTeamFormation] = React.useState(false);
  const [showCompatibility, setShowCompatibility] = React.useState(false);
  const [showNotification, setShowNotification] = React.useState(false);
  const [showMatchNotification, setShowMatchNotification] = React.useState(false);

  const compatibilityData = {
    userSkills: ["React", "TypeScript", "Node.js", "UI/UX Design"],
    partnerSkills: ["Python", "Machine Learning", "Data Analysis", "API Development"],
    matchPercentage: 87,
    complementarySkills: ["Frontend + Backend", "Design + Data"],
    sharedSkills: ["TypeScript", "API Development"],
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] p-8">
      {/* Header */}
      <motion.div
        className="mb-12 text-center"
        variants={fadeIn}
        initial="initial"
        animate="animate"
      >
        <h1 className="text-gradient-purple mb-4 text-5xl font-bold">HackMate Design System</h1>
        <p className="text-lg text-[var(--text-secondary)]">
          Phase 5: Frontend Polish & UX - Complete Implementation
        </p>
        <div className="mt-6 flex justify-center gap-4">
          <ThemeToggle />
          <CompactThemeToggle />
          <LabeledThemeToggle />
        </div>
      </motion.div>
      <motion.div
        className="mx-auto max-w-7xl space-y-12"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        {/* Color Palette Section */}
        <motion.section variants={staggerItem}>
          <h2 className="mb-6 text-3xl font-bold text-[var(--text-primary)]">🎨 Color Palette</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <GlassCard glow="purple">
              <div className="space-y-4">
                <div className="bg-gradient-purple h-20 rounded-lg" />
                <h3 className="font-semibold text-[var(--text-primary)]">Primary Purple</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Main CTA and interactive elements
                </p>
              </div>
            </GlassCard>
            <GlassCard glow="teal">
              <div className="space-y-4">
                <div className="bg-gradient-teal h-20 rounded-lg" />
                <h3 className="font-semibold text-[var(--text-primary)]">Secondary Teal</h3>
                <p className="text-sm text-[var(--text-secondary)]">Complementary accent color</p>
              </div>
            </GlassCard>
            <GlassCard glow="pink">
              <div className="space-y-4">
                <div className="h-20 rounded-lg bg-gradient-to-br from-[var(--accent-pink)] to-[var(--accent-purple)]" />
                <h3 className="font-semibold text-[var(--text-primary)]">Tertiary Pink</h3>
                <p className="text-sm text-[var(--text-secondary)]">Highlights and celebrations</p>
              </div>
            </GlassCard>
          </div>
        </motion.section>

        {/* Glassmorphism Cards */}
        <motion.section variants={staggerItem}>
          <h2 className="mb-6 text-3xl font-bold text-[var(--text-primary)]">
            💎 Glassmorphism Cards
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <GlassCard variant="default">
              <GlassCardHeader>
                <GlassCardTitle>Default Card</GlassCardTitle>
                <GlassCardDescription>Standard glassmorphism effect</GlassCardDescription>
              </GlassCardHeader>
              <GlassCardContent>
                <p className="text-sm text-[var(--text-secondary)]">
                  Frosted glass with subtle transparency
                </p>
              </GlassCardContent>
            </GlassCard>

            <GlassCard variant="strong" neonBorder>
              <GlassCardHeader>
                <GlassCardTitle>Strong + Neon</GlassCardTitle>
                <GlassCardDescription>Enhanced glass with neon border</GlassCardDescription>
              </GlassCardHeader>
              <GlassCardContent>
                <p className="text-sm text-[var(--text-secondary)]">
                  More opaque with glowing border
                </p>
              </GlassCardContent>
            </GlassCard>

            <InteractiveGlassCard onClick={() => {}} className="">
              <GlassCardHeader>
                <GlassCardTitle>Interactive</GlassCardTitle>
                <GlassCardDescription>Hover to see the effect</GlassCardDescription>
              </GlassCardHeader>
              <GlassCardContent>
                <p className="text-sm text-[var(--text-secondary)]">Scales and glows on hover</p>
              </GlassCardContent>
            </InteractiveGlassCard>
          </div>
        </motion.section>

        {/* Stat Cards */}
        <motion.section variants={staggerItem}>
          <h2 className="mb-6 text-3xl font-bold text-[var(--text-primary)]">📊 Dashboard Stats</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
            <StatCard
              title="Total Matches"
              value="24"
              change="+12% this week"
              trend="up"
              icon={<Users className="h-6 w-6" />}
              glow="purple"
            />
            <StatCard
              title="Compatibility"
              value="87%"
              change="Above average"
              trend="up"
              icon={<Heart className="h-6 w-6" />}
              glow="teal"
            />
            <StatCard
              title="Skills Matched"
              value="15"
              change="5 new this month"
              trend="up"
              icon={<Code className="h-6 w-6" />}
              glow="pink"
            />
            <StatCard
              title="Team Rating"
              value="4.8"
              change="Excellent"
              trend="up"
              icon={<Star className="h-6 w-6" />}
              glow="purple"
            />
          </div>
        </motion.section>

        {/* Typewriter Effects */}
        <motion.section variants={staggerItem}>
          <h2 className="mb-6 text-3xl font-bold text-[var(--text-primary)]">
            ⌨️ Typewriter Effects
          </h2>
          <div className="space-y-6">
            <GlassCard>
              <GlassCardContent>
                <Typewriter text="Finding the perfect teammates for your hackathon project..." />
              </GlassCardContent>
            </GlassCard>
            <GlassCard>
              <GlassCardContent>
                <GradientTypewriter
                  text="AI-powered matching algorithm analyzing your skills..."
                  gradient="purple"
                />
              </GlassCardContent>
            </GlassCard>
            <AISuggestion
              text="Based on your profile, we recommend connecting with developers who have complementary backend skills."
              icon={<Sparkles className="h-5 w-5" />}
            />
            <GlassCard>
              <GlassCardContent>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-[var(--text-secondary)]">AI is thinking</span>
                  <TypingIndicator />
                </div>
              </GlassCardContent>
            </GlassCard>
          </div>
        </motion.section>

        {/* Animations */}
        <motion.section variants={staggerItem}>
          <h2 className="mb-6 text-3xl font-bold text-[var(--text-primary)]">
            ✨ Lottie & SVG Animations
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
            <GlassCard>
              <GlassCardContent className="flex flex-col items-center">
                <SearchingAnimation size="md" />
              </GlassCardContent>
            </GlassCard>
            <GlassCard>
              <GlassCardContent className="flex flex-col items-center">
                <ConnectingNetworkAnimation size="md" />
                <p className="mt-4 text-center text-sm text-[var(--text-secondary)]">Network</p>
              </GlassCardContent>
            </GlassCard>
            <GlassCard>
              <GlassCardContent className="flex flex-col items-center">
                <SuccessCheckmarkAnimation size="md" />
                <p className="mt-4 text-center text-sm text-[var(--text-secondary)]">Success</p>
              </GlassCardContent>
            </GlassCard>
            <GlassCard>
              <GlassCardContent className="flex flex-col items-center">
                <LoadingSpinner size="lg" color="purple" />
                <p className="mt-4 text-center text-sm text-[var(--text-secondary)]">Loading</p>
              </GlassCardContent>
            </GlassCard>
          </div>
        </motion.section>

        {/* Interactive Demos */}
        <motion.section variants={staggerItem}>
          <h2 className="mb-6 text-3xl font-bold text-[var(--text-primary)]">
            🎮 Interactive Demos
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <GlassCard>
              <GlassCardHeader>
                <GlassCardTitle>Connection Animation</GlassCardTitle>
                <GlassCardDescription>
                  Triggered when requesting to join a team
                </GlassCardDescription>
              </GlassCardHeader>
              <GlassCardContent>
                <button
                  onClick={() => setShowConnection(true)}
                  className="w-full rounded-lg bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-teal)] px-4 py-3 font-semibold text-white transition-all hover:shadow-xl"
                >
                  Show Connection
                </button>
              </GlassCardContent>
            </GlassCard>

            <GlassCard>
              <GlassCardHeader>
                <GlassCardTitle>Success Animation</GlassCardTitle>
                <GlassCardDescription>Shown when connection is successful</GlassCardDescription>
              </GlassCardHeader>
              <GlassCardContent>
                <button
                  onClick={() => setShowSuccess(true)}
                  className="w-full rounded-lg bg-gradient-to-r from-[var(--success)] to-[var(--accent-teal)] px-4 py-3 font-semibold text-white transition-all hover:shadow-xl"
                >
                  Show Success
                </button>
              </GlassCardContent>
            </GlassCard>

            <GlassCard>
              <GlassCardHeader>
                <GlassCardTitle>Team Formation</GlassCardTitle>
                <GlassCardDescription>Animated team assembly visualization</GlassCardDescription>
              </GlassCardHeader>
              <GlassCardContent>
                <button
                  onClick={() => setShowTeamFormation(true)}
                  className="w-full rounded-lg bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-pink)] px-4 py-3 font-semibold text-white transition-all hover:shadow-xl"
                >
                  Form Team
                </button>
              </GlassCardContent>
            </GlassCard>

            <GlassCard>
              <GlassCardHeader>
                <GlassCardTitle>Compatibility Popup</GlassCardTitle>
                <GlassCardDescription>Detailed skill matching analysis</GlassCardDescription>
              </GlassCardHeader>
              <GlassCardContent>
                <button
                  onClick={() => setShowCompatibility(true)}
                  className="w-full rounded-lg bg-gradient-to-r from-[var(--accent-teal)] to-[var(--accent-purple)] px-4 py-3 font-semibold text-white transition-all hover:shadow-xl"
                >
                  View Compatibility
                </button>
              </GlassCardContent>
            </GlassCard>
          </div>
        </motion.section>

        {/* Notifications */}
        <motion.section variants={staggerItem}>
          <h2 className="mb-6 text-3xl font-bold text-[var(--text-primary)]">🔔 Notifications</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <GlassCard>
              <GlassCardHeader>
                <GlassCardTitle>Pulse Notification</GlassCardTitle>
              </GlassCardHeader>
              <GlassCardContent>
                <button
                  onClick={() => setShowNotification(true)}
                  className="w-full rounded-lg bg-[var(--accent-purple)] px-4 py-2 font-semibold text-white"
                >
                  Show Notification
                </button>
              </GlassCardContent>
            </GlassCard>

            <GlassCard>
              <GlassCardHeader>
                <GlassCardTitle>Match Notification</GlassCardTitle>
              </GlassCardHeader>
              <GlassCardContent>
                <button
                  onClick={() => setShowMatchNotification(true)}
                  className="w-full rounded-lg bg-[var(--accent-teal)] px-4 py-2 font-semibold text-white"
                >
                  New Match
                </button>
              </GlassCardContent>
            </GlassCard>

            <GlassCard>
              <GlassCardHeader>
                <GlassCardTitle>Notification Bell</GlassCardTitle>
              </GlassCardHeader>
              <GlassCardContent className="flex justify-center">
                <NotificationBell hasNotifications={true} count={5} />
              </GlassCardContent>
            </GlassCard>
          </div>
        </motion.section>

        {/* Quick Compatibility */}
        <motion.section variants={staggerItem}>
          <h2 className="mb-6 text-3xl font-bold text-[var(--text-primary)]">
            🎯 Quick Compatibility Cards
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <QuickCompatibility
              matchPercentage={92}
              topSkills={["React", "TypeScript", "Node.js"]}
              onClick={() => setShowCompatibility(true)}
            />
            <QuickCompatibility
              matchPercentage={85}
              topSkills={["Python", "ML", "Data Science"]}
              onClick={() => setShowCompatibility(true)}
            />
            <QuickCompatibility
              matchPercentage={78}
              topSkills={["UI/UX", "Figma", "Design Systems"]}
              onClick={() => setShowCompatibility(true)}
            />
          </div>
        </motion.section>

        {/* Celebration */}
        <motion.section variants={staggerItem}>
          <h2 className="mb-6 text-3xl font-bold text-[var(--text-primary)]">
            🎉 Celebration Animation
          </h2>
          <GlassCard>
            <GlassCardContent className="flex justify-center py-8">
              <CelebrationAnimation />
            </GlassCardContent>
          </GlassCard>
        </motion.section>
      </motion.div>
      {/* Animated Overlays */}
      <ConnectionAnimation isActive={showConnection} onComplete={() => setShowConnection(false)} />
      <SuccessConnection
        isActive={showSuccess}
        message="Successfully connected!"
        onComplete={() => setShowSuccess(false)}
      />
      <TeamFormation
        isActive={showTeamFormation}
        memberCount={4}
        onComplete={() => setShowTeamFormation(false)}
      />
      <CompatibilityPopup
        isOpen={showCompatibility}
        onClose={() => setShowCompatibility(false)}
        data={compatibilityData}
        userName="You"
        partnerName="Alex Chen"
      />
      <PulseNotification
        isVisible={showNotification}
        title="New Update"
        message="Your profile has been viewed by 3 potential teammates!"
        icon={<TrendingUp className="h-5 w-5" />}
        onClose={() => setShowNotification(false)}
      />
      <NewMatchNotification
        isVisible={showMatchNotification}
        matchName="Sarah Johnson"
        matchPercentage={87}
        onView={() => {
          setShowMatchNotification(false);
          setShowCompatibility(true);
        }}
        onClose={() => setShowMatchNotification(false)}
      />
    </div>
  );
}
