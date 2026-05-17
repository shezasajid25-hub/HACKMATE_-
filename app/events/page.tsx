"use client";

import { useState, useEffect } from "react";
import { Search, MapPin, Calendar, Grid, List, SlidersHorizontal } from "lucide-react";
import EventMap from "@/components/events/event-map";
import EventCard from "@/components/events/event-card";
import EventFilters from "@/components/events/event-filters";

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

interface Filters {
  search: string;
  city: string;
  tags: string[];
  startDate: string;
  endDate: string;
  radius: number;
  latitude?: number;
  longitude?: number;
  sortBy: "date" | "distance" | "popularity";
}

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list" | "map">("grid");
  const [showFilters, setShowFilters] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  const [filters, setFilters] = useState<Filters>({
    search: "",
    city: "",
    tags: [],
    startDate: "",
    endDate: "",
    radius: 50, // km
    sortBy: "date",
  });

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/events");
      if (response.ok) {
        const data = await response.json();
        setEvents(data.events || []);
      }
    } catch (error) {
      console.error("Failed to fetch events:", error);
    } finally {
      setLoading(false);
    }
  };

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (_error) => {
          console.log("Location access denied, using default location");
          // Default to San Francisco
          setUserLocation({ lat: 37.7749, lng: -122.4194 });
        }
      );
    } else {
      setUserLocation({ lat: 37.7749, lng: -122.4194 });
    }
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const applyFiltersAndSort = () => {
    let filtered = [...events];

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (event) =>
          event.title.toLowerCase().includes(searchLower) ||
          event.description.toLowerCase().includes(searchLower) ||
          event.organizerName.toLowerCase().includes(searchLower)
      );
    }

    // City filter
    if (filters.city) {
      filtered = filtered.filter((event) =>
        event.city?.toLowerCase().includes(filters.city.toLowerCase())
      );
    }

    // Tags filter
    if (filters.tags.length > 0) {
      filtered = filtered.filter((event) => filters.tags.some((tag) => event.tags.includes(tag)));
    }

    // Date range filter
    if (filters.startDate) {
      filtered = filtered.filter(
        (event) => new Date(event.startDate) >= new Date(filters.startDate)
      );
    }
    if (filters.endDate) {
      filtered = filtered.filter((event) => new Date(event.endDate) <= new Date(filters.endDate));
    }

    // Distance filter
    if (userLocation && filters.radius) {
      filtered = filtered.filter((event) => {
        if (!event.latitude || !event.longitude) return false;
        const distance = calculateDistance(
          userLocation.lat,
          userLocation.lng,
          event.latitude,
          event.longitude
        );
        return distance <= filters.radius;
      });
    }

    // Sort
    if (filters.sortBy === "date") {
      filtered.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
    } else if (filters.sortBy === "distance" && userLocation) {
      filtered.sort((a, b) => {
        const distA =
          a.latitude && a.longitude
            ? calculateDistance(userLocation.lat, userLocation.lng, a.latitude, a.longitude)
            : Number.POSITIVE_INFINITY;
        const distB =
          b.latitude && b.longitude
            ? calculateDistance(userLocation.lat, userLocation.lng, b.latitude, b.longitude)
            : Number.POSITIVE_INFINITY;
        return distA - distB;
      });
    } else if (filters.sortBy === "popularity") {
      filtered.sort((a, b) => (b._count?.registrations || 0) - (a._count?.registrations || 0));
    }

    setFilteredEvents(filtered);
  };

  // Fetch events
  useEffect(() => {
    fetchEvents();
    getUserLocation();
  }, []);

  // Apply filters and sorting
  useEffect(() => {
    applyFiltersAndSort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events, filters, userLocation]);

  const handleFilterChange = (newFilters: Partial<Filters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="border-b border-white/10 bg-black/20 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="mb-2 text-4xl font-bold text-white">Discover Events</h1>
          <p className="text-gray-300">Find hackathons and tech events near you</p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Search and Controls */}
        <div className="mb-6 space-y-4">
          {/* Search Bar */}
          <div className="flex flex-wrap gap-4">
            <div className="min-w-[300px] flex-1">
              <div className="relative">
                <Search className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
                <input
                  type="text"
                  placeholder="Search events..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange({ search: e.target.value })}
                  className="w-full rounded-lg border border-white/20 bg-white/10 py-3 pr-4 pl-10 text-white placeholder-gray-400 backdrop-blur-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>
            </div>

            {/* View Mode Toggle */}
            <div className="flex gap-2 rounded-lg bg-white/10 p-1 backdrop-blur-sm">
              <button
                onClick={() => setViewMode("grid")}
                className={`rounded p-2 ${viewMode === "grid" ? "bg-purple-600 text-white" : "text-gray-300 hover:text-white"}`}
                title="Grid View"
              >
                <Grid className="h-5 w-5" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`rounded p-2 ${viewMode === "list" ? "bg-purple-600 text-white" : "text-gray-300 hover:text-white"}`}
                title="List View"
              >
                <List className="h-5 w-5" />
              </button>
              <button
                onClick={() => setViewMode("map")}
                className={`rounded p-2 ${viewMode === "map" ? "bg-purple-600 text-white" : "text-gray-300 hover:text-white"}`}
                title="Map View"
              >
                <MapPin className="h-5 w-5" />
              </button>
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-3 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              <SlidersHorizontal className="h-5 w-5" />
              Filters
            </button>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <EventFilters
              filters={filters}
              onFilterChange={handleFilterChange}
              userLocation={userLocation}
            />
          )}

          {/* Quick Filters */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleFilterChange({ sortBy: "date" })}
              className={`rounded-lg px-4 py-2 text-sm ${
                filters.sortBy === "date"
                  ? "bg-purple-600 text-white"
                  : "bg-white/10 text-gray-300 hover:bg-white/20"
              }`}
            >
              <Calendar className="mr-1 inline h-4 w-4" />
              By Date
            </button>
            <button
              onClick={() => handleFilterChange({ sortBy: "distance" })}
              className={`rounded-lg px-4 py-2 text-sm ${
                filters.sortBy === "distance"
                  ? "bg-purple-600 text-white"
                  : "bg-white/10 text-gray-300 hover:bg-white/20"
              }`}
              disabled={!userLocation}
            >
              <MapPin className="mr-1 inline h-4 w-4" />
              By Distance
            </button>
            <button
              onClick={() => handleFilterChange({ sortBy: "popularity" })}
              className={`rounded-lg px-4 py-2 text-sm ${
                filters.sortBy === "popularity"
                  ? "bg-purple-600 text-white"
                  : "bg-white/10 text-gray-300 hover:bg-white/20"
              }`}
            >
              🔥 Popular
            </button>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4 text-gray-300">
          Found {filteredEvents.length} event{filteredEvents.length !== 1 ? "s" : ""}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-purple-500"></div>
          </div>
        ) : viewMode === "map" ? (
          <EventMap
            events={filteredEvents}
            userLocation={userLocation}
            onEventClick={(eventId) => {
              if (typeof window !== "undefined") {
                window.location.href = `/events/${eventId}`;
              }
            }}
          />
        ) : (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
                : "space-y-4"
            }
          >
            {filteredEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                viewMode={viewMode}
                userLocation={userLocation}
                onDistanceCalculate={calculateDistance}
              />
            ))}
          </div>
        )}

        {!loading && filteredEvents.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-lg text-gray-400">No events found matching your criteria</p>
            <button
              onClick={() =>
                setFilters({
                  search: "",
                  city: "",
                  tags: [],
                  startDate: "",
                  endDate: "",
                  radius: 50,
                  sortBy: "date",
                })
              }
              className="mt-4 rounded-lg bg-purple-600 px-6 py-2 text-white transition-colors hover:bg-purple-700"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
