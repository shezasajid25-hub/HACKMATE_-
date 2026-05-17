"use client";

import { Calendar, MapPin, Users, Clock } from "lucide-react";
import Link from "next/link";

interface Event {
  id: string;
  title: string;
  description: string;
  shortDesc?: string;
  organizerName: string;
  venue?: string;
  city?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  startDate: string;
  endDate: string;
  maxParticipants?: number;
  tags: string[];
  status: string;
  _count?: {
    registrations: number;
  };
}

interface EventCardProps {
  event: Event;
  viewMode: "grid" | "list";
  userLocation: { lat: number; lng: number } | null;
  onDistanceCalculate: (lat1: number, lon1: number, lat2: number, lon2: number) => number;
}

export default function EventCard({
  event,
  viewMode,
  userLocation,
  onDistanceCalculate,
}: EventCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getTimeUntilEvent = (startDate: string) => {
    const now = new Date();
    const start = new Date(startDate);
    const diff = start.getTime() - now.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days < 0) return "Ongoing";
    if (days === 0) return "Today";
    if (days === 1) return "Tomorrow";
    return `In ${days} days`;
  };

  const getDistance = () => {
    if (!userLocation || !event.latitude || !event.longitude) return null;
    const distance = onDistanceCalculate(
      userLocation.lat,
      userLocation.lng,
      event.latitude,
      event.longitude
    );
    return distance < 1 ? `${Math.round(distance * 1000)}m` : `${Math.round(distance)}km`;
  };

  const registrationCount = event._count?.registrations || 0;
  const spotsLeft = event.maxParticipants ? event.maxParticipants - registrationCount : null;
  const distance = getDistance();

  if (viewMode === "list") {
    return (
      <Link href={`/events/${event.id}`}>
        <div className="cursor-pointer rounded-lg border border-white/20 bg-white/10 p-6 backdrop-blur-sm transition-all hover:scale-[1.02] hover:bg-white/15">
          <div className="flex flex-col gap-6 md:flex-row">
            {/* Date Badge */}
            <div className="flex h-20 w-20 flex-shrink-0 flex-col items-center justify-center rounded-lg bg-purple-600 text-white">
              <div className="text-2xl font-bold">{new Date(event.startDate).getDate()}</div>
              <div className="text-xs uppercase">
                {new Date(event.startDate).toLocaleDateString("en-US", { month: "short" })}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1">
              <div className="mb-2 flex items-start justify-between">
                <h3 className="text-xl font-bold text-white">{event.title}</h3>
                <span className="rounded-full bg-green-600/20 px-3 py-1 text-sm text-green-300">
                  {getTimeUntilEvent(event.startDate)}
                </span>
              </div>

              <p className="mb-4 line-clamp-2 text-gray-300">
                {event.shortDesc || event.description}
              </p>

              <div className="flex flex-wrap gap-4 text-sm text-gray-300">
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {event.city}, {event.country}
                  {distance && <span className="ml-1 text-purple-400">({distance})</span>}
                </div>
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {registrationCount} registered
                  {spotsLeft !== null && spotsLeft > 0 && (
                    <span className="ml-1 text-green-400">({spotsLeft} spots left)</span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {formatDate(event.startDate)} - {formatDate(event.endDate)}
                </div>
              </div>

              {/* Tags */}
              {event.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {event.tags.slice(0, 3).map((tag, index) => (
                    <span
                      key={index}
                      className="rounded bg-purple-600/20 px-2 py-1 text-xs text-purple-300"
                    >
                      {tag}
                    </span>
                  ))}
                  {event.tags.length > 3 && (
                    <span className="rounded bg-white/10 px-2 py-1 text-xs text-gray-400">
                      +{event.tags.length - 3} more
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </Link>
    );
  }

  // Grid view
  return (
    <Link href={`/events/${event.id}`}>
      <div className="flex h-full cursor-pointer flex-col overflow-hidden rounded-lg border border-white/20 bg-white/10 backdrop-blur-sm transition-all hover:scale-[1.02] hover:bg-white/15">
        {/* Header with Date */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-sm text-white opacity-90">{formatDate(event.startDate)}</div>
              <div className="mt-1 text-xs text-white opacity-75">
                {event.city}, {event.country}
              </div>
            </div>
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs text-white">
              {getTimeUntilEvent(event.startDate)}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col p-4">
          <h3 className="mb-2 line-clamp-2 text-lg font-bold text-white">{event.title}</h3>

          <p className="mb-4 line-clamp-3 flex-1 text-sm text-gray-300">
            {event.shortDesc || event.description}
          </p>

          {/* Stats */}
          <div className="mb-4 space-y-2 text-sm text-gray-300">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-purple-400" />
              <span>{registrationCount} registered</span>
              {spotsLeft !== null && spotsLeft > 0 && (
                <span className="text-green-400">• {spotsLeft} spots left</span>
              )}
            </div>
            {distance && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-purple-400" />
                <span>{distance} away</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-purple-400" />
              <span>
                {new Date(event.endDate).getDate() - new Date(event.startDate).getDate() + 1} days
              </span>
            </div>
          </div>

          {/* Tags */}
          {event.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {event.tags.slice(0, 2).map((tag, index) => (
                <span
                  key={index}
                  className="rounded bg-purple-600/20 px-2 py-1 text-xs text-purple-300"
                >
                  {tag}
                </span>
              ))}
              {event.tags.length > 2 && (
                <span className="rounded bg-white/10 px-2 py-1 text-xs text-gray-400">
                  +{event.tags.length - 2}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-white/10 bg-white/5 px-4 py-3">
          <div className="text-xs text-gray-400">
            Organized by <span className="text-purple-400">{event.organizerName}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
