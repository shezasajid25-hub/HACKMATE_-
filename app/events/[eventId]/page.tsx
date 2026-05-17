"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Calendar,
  MapPin,
  Users,
  Clock,
  Share2,
  ExternalLink,
  CheckCircle,
  AlertCircle,
  Trophy,
  Globe,
  UserPlus,
  X,
  Copy,
  Check,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Event {
  id: string;
  title: string;
  description: string;
  shortDesc?: string;
  organizerName: string;
  organizerEmail?: string;
  website?: string;
  isVirtual: boolean;
  venue?: string;
  address?: string;
  city?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  startDate: string;
  endDate: string;
  registrationDeadline?: string;
  maxTeamSize: number;
  minTeamSize: number;
  maxParticipants?: number;
  prizePool?: string;
  tags: string[];
  status: string;
  _count?: {
    registrations: number;
    teams: number;
  };
}

interface Team {
  id: string;
  name: string;
  description?: string;
  members: {
    id: string;
    user: {
      id: string;
      name: string;
      avatar?: string;
    };
    role: string;
  }[];
  _count: {
    members: number;
  };
}

interface Registration {
  id: string;
  status: "REGISTERED" | "WAITLISTED" | "CANCELLED";
  registeredAt: string;
}

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.eventId as string;

  const [event, setEvent] = useState<Event | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [registration, setRegistration] = useState<Registration | null>(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  const fetchEventDetails = useCallback(async () => {
    try {
      const response = await fetch(`/api/events/${eventId}`);
      if (response.ok) {
        const data = await response.json();
        setEvent(data.data);
      }
    } catch (error) {
      console.error("Error fetching event:", error);
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  const fetchTeams = useCallback(async () => {
    try {
      const response = await fetch(`/api/teams?eventId=${eventId}`);
      if (response.ok) {
        const data = await response.json();
        setTeams(data.data || []);
      }
    } catch (error) {
      console.error("Error fetching teams:", error);
    }
  }, [eventId]);

  const checkRegistration = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/session");
      if (!response.ok) return;

      const regResponse = await fetch(`/api/events/${eventId}/register`);
      if (regResponse.ok) {
        const data = await regResponse.json();
        setRegistration(data.data);
      }
    } catch {
      // User not logged in or not registered
    }
  }, [eventId]);

  useEffect(() => {
    fetchEventDetails();
    fetchTeams();
    checkRegistration();
  }, [fetchEventDetails, fetchTeams, checkRegistration]);

  // Countdown timer
  useEffect(() => {
    if (!event) return;

    const updateCountdown = () => {
      const now = new Date().getTime();
      const eventStart = new Date(event.startDate).getTime();
      const distance = eventStart - now;

      if (distance < 0) {
        setTimeLeft(null);
        return;
      }

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
      });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [event]);

  const handleRegister = async () => {
    setRegistering(true);
    try {
      const response = await fetch(`/api/events/${eventId}/register`, {
        method: "POST",
      });

      if (response.ok) {
        const data = await response.json();
        setRegistration(data.data);
        fetchEventDetails();
      } else if (response.status === 401) {
        router.push(`/login?redirectTo=/events/${eventId}`);
      } else {
        const error = await response.json();
        alert(error.error?.message || "Failed to register");
      }
    } catch (error) {
      console.error("Registration error:", error);
      alert("Failed to register for event");
    } finally {
      setRegistering(false);
    }
  };

  const handleCancelRegistration = async () => {
    if (!confirm("Are you sure you want to cancel your registration?")) return;

    try {
      const response = await fetch(`/api/events/${eventId}/register`, {
        method: "DELETE",
      });

      if (response.ok) {
        setRegistration(null);
        fetchEventDetails();
      }
    } catch (error) {
      console.error("Cancel registration error:", error);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: event?.title,
          text: event?.shortDesc || event?.description,
          url,
        });
      } catch {
        // User cancelled share
      }
    } else {
      setShowShareModal(true);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900">
        <div className="h-12 w-12 animate-spin rounded-full border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900">
        <div className="text-center">
          <h1 className="mb-4 text-2xl font-bold text-white">Event Not Found</h1>
          <button
            onClick={() => router.push("/events")}
            className="rounded-lg bg-purple-600 px-6 py-2 text-white transition-colors hover:bg-purple-700"
          >
            Back to Events
          </button>
        </div>
      </div>
    );
  }

  const spotsLeft = event.maxParticipants
    ? event.maxParticipants - (event._count?.registrations || 0)
    : null;
  const isFull = spotsLeft !== null && spotsLeft <= 0;
  const isRegistered = registration?.status === "REGISTERED";
  const isWaitlisted = registration?.status === "WAITLISTED";

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 px-4 py-8">
      <div className="mx-auto max-w-6xl">
        {/* Back Button */}
        <button
          onClick={() => router.push("/events")}
          className="mb-6 flex items-center gap-2 text-purple-400 transition-colors hover:text-purple-300"
        >
          ← Back to Events
        </button>

        {/* Hero Section with Glassmorphism */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl"
        >
          <div className="flex flex-col gap-6 lg:flex-row">
            {/* Left: Event Info */}
            <div className="flex-1">
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <h1 className="mb-2 text-4xl font-bold text-white">{event.title}</h1>
                  <p className="text-lg text-purple-300">{event.organizerName}</p>
                </div>
                <button
                  onClick={handleShare}
                  className="rounded-full bg-purple-600/20 p-3 transition-colors hover:bg-purple-600/30"
                >
                  <Share2 className="h-5 w-5 text-purple-400" />
                </button>
              </div>

              {event.shortDesc && <p className="mb-6 text-lg text-gray-300">{event.shortDesc}</p>}

              {/* Tags */}
              <div className="mb-6 flex flex-wrap gap-2">
                {event.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-purple-500/30 bg-purple-600/20 px-3 py-1 text-sm text-purple-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Quick Info Grid */}
              <div className="mb-6 grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 text-gray-300">
                  <Calendar className="h-5 w-5 text-purple-400" />
                  <div>
                    <p className="text-sm text-gray-400">Start Date</p>
                    <p className="font-semibold">
                      {new Date(event.startDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-gray-300">
                  <Clock className="h-5 w-5 text-purple-400" />
                  <div>
                    <p className="text-sm text-gray-400">Duration</p>
                    <p className="font-semibold">
                      {Math.ceil(
                        (new Date(event.endDate).getTime() - new Date(event.startDate).getTime()) /
                          (1000 * 60 * 60 * 24)
                      )}{" "}
                      days
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-gray-300">
                  {event.isVirtual ? (
                    <Globe className="h-5 w-5 text-purple-400" />
                  ) : (
                    <MapPin className="h-5 w-5 text-purple-400" />
                  )}
                  <div>
                    <p className="text-sm text-gray-400">Location</p>
                    <p className="font-semibold">
                      {event.isVirtual ? "Virtual" : `${event.city}, ${event.country}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-gray-300">
                  <Users className="h-5 w-5 text-purple-400" />
                  <div>
                    <p className="text-sm text-gray-400">Team Size</p>
                    <p className="font-semibold">
                      {event.minTeamSize}-{event.maxTeamSize} members
                    </p>
                  </div>
                </div>
              </div>

              {event.prizePool && (
                <div className="mb-6 flex items-center gap-3 text-gray-300">
                  <Trophy className="h-5 w-5 text-yellow-400" />
                  <div>
                    <p className="text-sm text-gray-400">Prize Pool</p>
                    <p className="font-semibold text-yellow-400">{event.prizePool}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Countdown Timer & Registration */}
            <div className="lg:w-80">
              {/* Countdown Timer */}
              {timeLeft && (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="mb-4 rounded-xl border border-purple-500/30 bg-gradient-to-br from-purple-600/20 to-pink-600/20 p-6 backdrop-blur-xl"
                >
                  <h3 className="mb-4 text-center font-semibold text-white">Event Starts In</h3>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { label: "Days", value: timeLeft.days },
                      { label: "Hours", value: timeLeft.hours },
                      { label: "Mins", value: timeLeft.minutes },
                      { label: "Secs", value: timeLeft.seconds },
                    ].map((item) => (
                      <div key={item.label} className="text-center">
                        <motion.div
                          key={item.value}
                          initial={{ scale: 1.2 }}
                          animate={{ scale: 1 }}
                          className="mb-1 rounded-lg bg-white/10 p-3"
                        >
                          <p className="text-2xl font-bold text-white">{item.value}</p>
                        </motion.div>
                        <p className="text-xs text-gray-400">{item.label}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Registration Card */}
              <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
                <div className="mb-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-gray-400">Participants</span>
                    <span className="font-semibold text-white">
                      {event._count?.registrations || 0}
                      {event.maxParticipants && ` / ${event.maxParticipants}`}
                    </span>
                  </div>
                  {event.maxParticipants && (
                    <div className="h-2 w-full rounded-full bg-gray-700">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: `${Math.min(
                            ((event._count?.registrations || 0) / event.maxParticipants) * 100,
                            100
                          )}%`,
                        }}
                        className={`h-2 rounded-full ${
                          isFull ? "bg-red-500" : "bg-gradient-to-r from-purple-500 to-pink-500"
                        }`}
                      />
                    </div>
                  )}
                  {spotsLeft !== null && spotsLeft > 0 && spotsLeft <= 10 && (
                    <p className="mt-2 text-sm text-yellow-400">Only {spotsLeft} spots left!</p>
                  )}
                </div>

                {isRegistered && (
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="mb-4 rounded-lg border border-green-500/30 bg-green-600/20 p-4"
                  >
                    <div className="mb-2 flex items-center gap-2 text-green-400">
                      <CheckCircle className="h-5 w-5" />
                      <span className="font-semibold">You&apos;re Registered!</span>
                    </div>
                    <p className="text-sm text-gray-300">
                      Registered on {new Date(registration.registeredAt).toLocaleDateString()}
                    </p>
                  </motion.div>
                )}

                {isWaitlisted && (
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="mb-4 rounded-lg border border-yellow-500/30 bg-yellow-600/20 p-4"
                  >
                    <div className="mb-2 flex items-center gap-2 text-yellow-400">
                      <AlertCircle className="h-5 w-5" />
                      <span className="font-semibold">You&apos;re on the Waitlist</span>
                    </div>
                    <p className="text-sm text-gray-300">
                      You&apos;ll be notified if a spot opens up
                    </p>
                  </motion.div>
                )}

                {!registration ? (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleRegister}
                    disabled={registering}
                    className={`w-full rounded-lg py-3 font-semibold transition-all ${
                      isFull
                        ? "bg-yellow-600 text-white hover:bg-yellow-700"
                        : "bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700"
                    } flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50`}
                  >
                    {registering ? (
                      <>
                        <div className="h-5 w-5 animate-spin rounded-full border-t-2 border-b-2 border-white"></div>
                        Registering...
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-5 w-5" />
                        {isFull ? "Join Waitlist" : "Register Now"}
                      </>
                    )}
                  </motion.button>
                ) : (
                  <button
                    onClick={handleCancelRegistration}
                    className="w-full rounded-lg border border-red-500/30 bg-red-600/20 py-3 font-semibold text-red-400 transition-all hover:bg-red-600/30"
                  >
                    Cancel Registration
                  </button>
                )}

                {event.website && (
                  <a
                    href={event.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 py-2 font-semibold text-gray-300 transition-all hover:bg-white/10"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Visit Website
                  </a>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Description */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6 rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl"
        >
          <h2 className="mb-4 text-2xl font-bold text-white">About This Event</h2>
          <p className="leading-relaxed whitespace-pre-wrap text-gray-300">{event.description}</p>
        </motion.div>

        {/* Teams Section */}
        {teams.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl"
          >
            <h2 className="mb-6 text-2xl font-bold text-white">
              Registered Teams ({teams.length})
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {teams.map((team) => (
                <motion.div
                  key={team.id}
                  whileHover={{ scale: 1.02 }}
                  className="cursor-pointer rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl transition-all hover:border-purple-500/50"
                  onClick={() => router.push(`/teams/${team.id}`)}
                >
                  <h3 className="mb-2 text-lg font-semibold text-white">{team.name}</h3>
                  {team.description && (
                    <p className="mb-3 line-clamp-2 text-sm text-gray-400">{team.description}</p>
                  )}
                  <div className="flex items-center gap-2 text-gray-300">
                    <Users className="h-4 w-4 text-purple-400" />
                    <span className="text-sm">
                      {team._count.members} member{team._count.members !== 1 ? "s" : ""}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={() => setShowShareModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md rounded-2xl border border-white/10 bg-gray-900/90 p-6 backdrop-blur-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-xl font-bold text-white">Share Event</h3>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="rounded-lg p-2 transition-colors hover:bg-white/10"
                >
                  <X className="h-5 w-5 text-gray-400" />
                </button>
              </div>

              <div className="mb-4 flex items-center gap-2">
                <input
                  type="text"
                  value={window.location.href}
                  readOnly
                  className="flex-1 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-300"
                />
                <button
                  onClick={copyToClipboard}
                  className="rounded-lg bg-purple-600 p-2 transition-colors hover:bg-purple-700"
                >
                  {copied ? (
                    <Check className="h-5 w-5 text-white" />
                  ) : (
                    <Copy className="h-5 w-5 text-white" />
                  )}
                </button>
              </div>

              {copied && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center text-sm text-green-400"
                >
                  Link copied to clipboard!
                </motion.p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
