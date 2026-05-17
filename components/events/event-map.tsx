"use client";

import dynamic from "next/dynamic";

export interface Event {
  id: string;
  title: string;
  city?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  startDate: string;
  tags: string[];
}

export interface EventMapProps {
  events: Event[];
  userLocation: { lat: number; lng: number } | null;
  onEventClick: (eventId: string) => void;
}

// Dynamically import the map component to avoid SSR issues
const DynamicMap = dynamic(() => import("./event-map-client"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[600px] w-full items-center justify-center overflow-hidden rounded-lg border border-white/20 bg-white/10 backdrop-blur-sm">
      <p className="text-gray-400">Loading map...</p>
    </div>
  ),
});

export default function EventMap(props: EventMapProps) {
  return <DynamicMap {...props} />;
}
