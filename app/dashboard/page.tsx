"use client";

import React from "react";
import { motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Users,
  Calendar,
  Zap,
  Heart,
  Code,
  Star,
  MapPin,
  Clock,
  ArrowRight,
  Settings,
  LogOut,
  Activity,
  Target,
  Sparkles,
} from "lucide-react";
import {
  GlassCard,
  GlassCardHeader,
  GlassCardTitle,
  GlassCardDescription,
  GlassCardContent,
  InteractiveGlassCard,
  StatCard,
} from "@/components/ui/glass-card";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { NotificationBell } from "@/components/ui/pulse-notification";
import { LoadingSpinner } from "@/components/ui/lottie-animation";
import { staggerContainer, staggerItem } from "@/lib/animations";

interface DashboardData {
  user: {
    id: string;
    email: string;
    name?: string;
    avatar?: string;
  };
  stats: {
    totalMatches: number;
    compatibility: number;
    skillsMatched: number;
    teamRating: number;
  };
  recentActivity: Array<{
    id: string;
    type: "match" | "event" | "team" | "skill";
    title: string;
    description: string;
    timestamp: string;
    icon: string;
  }>;
  upcomingEvents: Array<{
    id: string;
    title: string;
    date: string;
    location: string;
    registrations: number;
  }>;
  matchRecommendations: Array<{
    id: string;
    name: string;
    compatibility: number;
    skills: string[];
    avatar?: string;
  }>;
}

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(true);
  const [data, setData] = React.useState<DashboardData | null>(null);
  const supabase = createClient();

  React.useEffect(() => {
    async function loadDashboard() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          router.push("/login");
          return;
        }

        // Mock data for demonstration - replace with actual API calls
        const dashboardData: DashboardData = {
          user: {
            id: user.id,
            email: user.email || "",
            name: user.user_metadata?.name || "User",
            avatar: user.user_metadata?.avatar_url,
          },
          stats: {
            totalMatches: 24,
            compatibility: 87,
            skillsMatched: 15,
            teamRating: 4.8,
          },
          recentActivity: [
            {
              id: "1",
              type: "match",
              title: "New Match Found",
              description: "You matched with Sarah Johnson (92% compatibility)",
              timestamp: "2 hours ago",
              icon: "🤝",
            },
            {
              id: "2",
              type: "event",
              title: "Event Registration",
              description: "Successfully registered for HackTech 2024",
              timestamp: "5 hours ago",
              icon: "🎉",
            },
            {
              id: "3",
              type: "team",
              title: "Team Invitation",
              description: 'Alex Chen invited you to join "AI Innovators"',
              timestamp: "1 day ago",
              icon: "👥",
            },
            {
              id: "4",
              type: "skill",
              title: "Skill Updated",
              description: "Added React Native to your skill profile",
              timestamp: "2 days ago",
              icon: "⚡",
            },
          ],
          upcomingEvents: [
            {
              id: "1",
              title: "HackTech 2024",
              date: "2024-06-15",
              location: "San Francisco, CA",
              registrations: 1250,
            },
            {
              id: "2",
              title: "AI Hackathon",
              date: "2024-07-01",
              location: "Virtual",
              registrations: 890,
            },
            {
              id: "3",
              title: "Web3 Summit",
              date: "2024-07-20",
              location: "New York, NY",
              registrations: 650,
            },
          ],
          matchRecommendations: [
            {
              id: "1",
              name: "Sarah Johnson",
              compatibility: 92,
              skills: ["React", "TypeScript", "Node.js"],
            },
            {
              id: "2",
              name: "Alex Chen",
              compatibility: 88,
              skills: ["Python", "ML", "Data Science"],
            },
            {
              id: "3",
              name: "Maria Garcia",
              compatibility: 85,
              skills: ["UI/UX", "Figma", "Design Systems"],
            },
          ],
        };

        setData(dashboardData);
      } catch (error) {
        console.error("Error loading dashboard:", error);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [router, supabase]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)]">
        <LoadingSpinner size="lg" color="purple" />
      </div>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-[var(--border-subtle)] bg-[var(--bg-glass)] backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-8">
              <motion.h1
                className="text-gradient-purple text-2xl font-bold"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                HackMate
              </motion.h1>
              {/* FIX 1: replaced all <a> tags with Next.js <Link> for client-side navigation */}
              <nav className="hidden gap-6 md:flex" role="navigation" aria-label="Main navigation">
                <Link
                  href="/dashboard"
                  className="text-sm font-medium text-[var(--text-primary)] transition-colors hover:text-[var(--accent-purple)]"
                  aria-current="page"
                >
                  Dashboard
                </Link>
                <Link
                  href="/matches"
                  className="text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-purple)]"
                >
                  Matches
                </Link>
                <Link
                  href="/events"
                  className="text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-purple)]"
                >
                  Events
                </Link>
                <Link
                  href="/profile"
                  className="text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-purple)]"
                >
                  Profile
                </Link>
              </nav>
            </div>
            <div className="flex items-center gap-4">
              <ThemeToggle />
              <NotificationBell hasNotifications={true} count={3} />
              <button
                onClick={() => router.push("/profile")}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-secondary)]"
                aria-label="View profile"
              >
                <Settings className="h-4 w-4" />
                <span className="hidden sm:inline">{data.user.name}</span>
              </button>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-secondary)]"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="space-y-8"
        >
          {/* Welcome Section */}
          <motion.div variants={staggerItem}>
            <h2 className="mb-2 text-3xl font-bold text-[var(--text-primary)]">
              Welcome back, {data.user.name}! 👋
            </h2>
            <p className="text-[var(--text-secondary)]">
              Here&apos;s what&apos;s happening with your hackathon journey
            </p>
          </motion.div>

          {/* Stats Grid */}
          <motion.section variants={staggerItem} aria-labelledby="stats-heading">
            <h3 id="stats-heading" className="sr-only">
              Dashboard Statistics
            </h3>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Total Matches"
                value={data.stats.totalMatches}
                change="+12% this week"
                trend="up"
                icon={<Users className="h-6 w-6" />}
                glow="purple"
              />
              <StatCard
                title="Compatibility"
                value={`${data.stats.compatibility}%`}
                change="Above average"
                trend="up"
                icon={<Heart className="h-6 w-6" />}
                glow="teal"
              />
              <StatCard
                title="Skills Matched"
                value={data.stats.skillsMatched}
                change="5 new this month"
                trend="up"
                icon={<Code className="h-6 w-6" />}
                glow="pink"
              />
              <StatCard
                title="Team Rating"
                value={data.stats.teamRating}
                change="Excellent"
                trend="up"
                icon={<Star className="h-6 w-6" />}
                glow="purple"
              />
            </div>
          </motion.section>

          {/* Main Grid */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Left Column - Activity Feed */}
            <motion.div variants={staggerItem} className="space-y-6 lg:col-span-2">
              {/* Activity Feed */}
              {/* FIX 2: moved id off GlassCardTitle (not part of its props) onto a wrapping <section> */}
              <section aria-labelledby="activity-heading">
                <GlassCard variant="strong">
                  <GlassCardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <GlassCardTitle>
                          <span id="activity-heading" className="flex items-center">
                            <Activity className="mr-2 inline h-6 w-6" />
                            Recent Activity
                          </span>
                        </GlassCardTitle>
                        <GlassCardDescription>
                          Your latest interactions and updates
                        </GlassCardDescription>
                      </div>
                      <button
                        className="text-sm font-medium text-[var(--accent-purple)] transition-colors hover:text-[var(--accent-purple-light)]"
                        aria-label="View all activity"
                      >
                        View All
                      </button>
                    </div>
                  </GlassCardHeader>
                  <GlassCardContent>
                    <div className="space-y-4" role="feed" aria-label="Activity feed">
                      {data.recentActivity.map((activity, index) => (
                        <motion.div
                          key={activity.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="flex items-start gap-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 p-4 transition-all hover:border-[var(--accent-purple)]/50 hover:bg-[var(--bg-secondary)]"
                          role="article"
                        >
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent-purple)]/10 text-2xl">
                            {activity.icon}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-[var(--text-primary)]">
                              {activity.title}
                            </p>
                            <p className="mt-1 text-sm text-[var(--text-secondary)]">
                              {activity.description}
                            </p>
                            <p className="mt-2 flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
                              <Clock className="h-3 w-3" />
                              {activity.timestamp}
                            </p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </GlassCardContent>
                </GlassCard>
              </section>

              {/* Upcoming Events */}
              <section aria-labelledby="events-heading">
                <GlassCard variant="strong">
                  <GlassCardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <GlassCardTitle>
                          <span id="events-heading" className="flex items-center">
                            <Calendar className="mr-2 inline h-6 w-6" />
                            Upcoming Events
                          </span>
                        </GlassCardTitle>
                        <GlassCardDescription>
                          Hackathons you&apos;re registered for
                        </GlassCardDescription>
                      </div>
                      <button
                        onClick={() => router.push("/events")}
                        className="text-sm font-medium text-[var(--accent-purple)] transition-colors hover:text-[var(--accent-purple-light)]"
                        aria-label="Browse all events"
                      >
                        Browse All
                      </button>
                    </div>
                  </GlassCardHeader>
                  <GlassCardContent>
                    <div className="space-y-4">
                      {data.upcomingEvents.map((event) => (
                        <InteractiveGlassCard
                          key={event.id}
                          onClick={() => router.push(`/events/${event.id}`)}
                          className="p-4"
                          aria-label={`View event ${event.title}`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="mb-2 font-semibold text-[var(--text-primary)]">
                                {event.title}
                              </h4>
                              <div className="space-y-1 text-sm text-[var(--text-secondary)]">
                                <p className="flex items-center gap-2">
                                  <Calendar className="h-4 w-4" />
                                  {new Date(event.date).toLocaleDateString("en-US", {
                                    month: "long",
                                    day: "numeric",
                                    year: "numeric",
                                  })}
                                </p>
                                <p className="flex items-center gap-2">
                                  <MapPin className="h-4 w-4" />
                                  {event.location}
                                </p>
                                <p className="flex items-center gap-2">
                                  <Users className="h-4 w-4" />
                                  {event.registrations} registered
                                </p>
                              </div>
                            </div>
                            <ArrowRight className="h-5 w-5 text-[var(--accent-purple)]" />
                          </div>
                        </InteractiveGlassCard>
                      ))}
                    </div>
                  </GlassCardContent>
                </GlassCard>
              </section>
            </motion.div>

            {/* Right Column - Match Recommendations */}
            <motion.div variants={staggerItem} className="space-y-6">
              <section aria-labelledby="recommendations-heading">
                <GlassCard variant="strong" glow="purple">
                  <GlassCardHeader>
                    <GlassCardTitle>
                      <span id="recommendations-heading" className="flex items-center">
                        <Sparkles className="mr-2 inline h-6 w-6" />
                        Match Recommendations
                      </span>
                    </GlassCardTitle>
                    <GlassCardDescription>AI-powered teammate suggestions</GlassCardDescription>
                  </GlassCardHeader>
                  <GlassCardContent>
                    <div className="space-y-4">
                      {data.matchRecommendations.map((match, index) => (
                        // FIX 3: replaced div[role="button"] with a semantic <button> element
                        <motion.button
                          key={match.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.1 }}
                          className="group w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 p-4 text-left transition-all hover:border-[var(--accent-purple)] hover:bg-[var(--bg-secondary)] hover:shadow-[var(--accent-purple)]/20 hover:shadow-lg"
                          onClick={() => router.push(`/matches?user=${match.id}`)}
                          aria-label={`View match with ${match.name}, ${match.compatibility}% compatibility`}
                        >
                          <div className="mb-3 flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[var(--accent-purple)] to-[var(--accent-teal)] text-lg font-bold text-white">
                                {match.name.charAt(0)}
                              </div>
                              <div>
                                <h4 className="font-semibold text-[var(--text-primary)]">
                                  {match.name}
                                </h4>
                                <div className="mt-1 flex items-center gap-1">
                                  <Target className="h-4 w-4 text-[var(--accent-teal)]" />
                                  <span className="text-sm font-medium text-[var(--accent-teal)]">
                                    {match.compatibility}% Match
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {match.skills.map((skill) => (
                              <span
                                key={skill}
                                className="rounded-full bg-[var(--accent-purple)]/10 px-3 py-1 text-xs font-medium text-[var(--accent-purple)]"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </motion.button>
                      ))}
                    </div>
                    <button
                      onClick={() => router.push("/matches")}
                      className="mt-6 w-full rounded-lg bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-teal)] px-4 py-3 font-semibold text-white transition-all hover:shadow-[var(--accent-purple)]/30 hover:shadow-xl"
                    >
                      View All Matches
                    </button>
                  </GlassCardContent>
                </GlassCard>
              </section>

              {/* Quick Actions */}
              <GlassCard variant="strong">
                <GlassCardHeader>
                  <GlassCardTitle>
                    <span className="flex items-center">
                      <Zap className="mr-2 inline h-6 w-6" />
                      Quick Actions
                    </span>
                  </GlassCardTitle>
                </GlassCardHeader>
                <GlassCardContent>
                  <div className="space-y-3">
                    <button
                      onClick={() => router.push("/profile")}
                      className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)]/50 px-4 py-3 text-left font-medium text-[var(--text-primary)] transition-all hover:border-[var(--accent-purple)] hover:bg-[var(--bg-secondary)]"
                    >
                      <Settings className="mr-2 inline h-5 w-5" />
                      Edit Profile
                    </button>
                    <button
                      onClick={() => router.push("/matches")}
                      className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)]/50 px-4 py-3 text-left font-medium text-[var(--text-primary)] transition-all hover:border-[var(--accent-purple)] hover:bg-[var(--bg-secondary)]"
                    >
                      <Users className="mr-2 inline h-5 w-5" />
                      Find Teammates
                    </button>
                    <button
                      onClick={() => router.push("/events")}
                      className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)]/50 px-4 py-3 text-left font-medium text-[var(--text-primary)] transition-all hover:border-[var(--accent-purple)] hover:bg-[var(--bg-secondary)]"
                    >
                      <Calendar className="mr-2 inline h-5 w-5" />
                      Browse Events
                    </button>
                  </div>
                </GlassCardContent>
              </GlassCard>
            </motion.div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
