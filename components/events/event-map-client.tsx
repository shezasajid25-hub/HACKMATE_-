"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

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

// Fix for default marker icons in Leaflet
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Custom user location icon
const userLocationIcon = new L.DivIcon({
  className: "custom-user-marker",
  html: `
    <div style="
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background-color: #3b82f6;
      border: 3px solid white;
      box-shadow: 0 0 10px rgba(59, 130, 246, 0.5);
    "></div>
  `,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

// Custom event marker icon
const eventMarkerIcon = new L.DivIcon({
  className: "custom-event-marker",
  html: `
    <div style="
      width: 40px;
      height: 40px;
      border-radius: 50% 50% 50% 0;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: 3px solid white;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
      transform: rotate(-45deg);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s ease;
    ">
      <div style="transform: rotate(45deg); font-size: 20px;">📍</div>
    </div>
  `,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40],
});

// Component to fit bounds when events change
function MapBoundsHandler({
  events,
  userLocation,
}: {
  events: Event[];
  userLocation: { lat: number; lng: number } | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (events.length === 0 && !userLocation) return;

    const bounds = L.latLngBounds([]);
    let hasValidBounds = false;

    // Add event locations to bounds
    events.forEach((event) => {
      if (event.latitude && event.longitude) {
        bounds.extend([event.latitude, event.longitude]);
        hasValidBounds = true;
      }
    });

    // Add user location to bounds
    if (userLocation) {
      bounds.extend([userLocation.lat, userLocation.lng]);
      hasValidBounds = true;
    }

    // Fit map to bounds
    if (hasValidBounds) {
      map.fitBounds(bounds, {
        padding: [50, 50],
        maxZoom: 12,
      });
    }
  }, [events, userLocation, map]);

  return null;
}

export default function EventMapClient({ events, userLocation, onEventClick }: EventMapProps) {
  const initialCenter: [number, number] = userLocation
    ? [userLocation.lat, userLocation.lng]
    : [37.7749, -122.4194]; // Default to San Francisco

  return (
    <div className="relative h-[600px] w-full overflow-hidden rounded-lg border border-white/20">
      <MapContainer
        center={initialCenter}
        zoom={10}
        style={{ height: "100%", width: "100%" }}
        className="z-0"
      >
        {/* OpenStreetMap Tile Layer - Dark Theme */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {/* User Location Marker */}
        {userLocation && (
          <Marker position={[userLocation.lat, userLocation.lng]} icon={userLocationIcon}>
            <Popup>
              <div style={{ color: "black", padding: "5px" }}>
                <strong>Your Location</strong>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Event Markers */}
        {events.map((event) => {
          if (!event.latitude || !event.longitude) return null;

          return (
            <Marker
              key={event.id}
              position={[event.latitude, event.longitude]}
              icon={eventMarkerIcon}
              eventHandlers={{
                click: () => onEventClick(event.id),
              }}
            >
              <Popup maxWidth={300}>
                <div style={{ color: "black", padding: "10px", minWidth: "200px" }}>
                  <h3 style={{ margin: "0 0 8px 0", fontSize: "16px", fontWeight: "bold" }}>
                    {event.title}
                  </h3>
                  <p style={{ margin: "4px 0", fontSize: "12px", color: "#666" }}>
                    📍 {event.city}, {event.country}
                  </p>
                  <p style={{ margin: "4px 0", fontSize: "12px", color: "#666" }}>
                    📅 {new Date(event.startDate).toLocaleDateString()}
                  </p>
                  {event.tags.length > 0 && (
                    <div
                      style={{ marginTop: "8px", display: "flex", flexWrap: "wrap", gap: "4px" }}
                    >
                      {event.tags.slice(0, 3).map((tag, idx) => (
                        <span
                          key={idx}
                          style={{
                            background: "#e0e7ff",
                            color: "#4f46e5",
                            padding: "2px 8px",
                            borderRadius: "12px",
                            fontSize: "10px",
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <button
                    onClick={() => {
                      if (typeof window !== "undefined") {
                        window.location.href = `/events/${event.id}`;
                      }
                    }}
                    style={{
                      marginTop: "12px",
                      width: "100%",
                      padding: "8px",
                      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                      color: "white",
                      border: "none",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontWeight: "600",
                      fontSize: "12px",
                    }}
                  >
                    View Details
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Fit bounds to show all markers */}
        <MapBoundsHandler events={events} userLocation={userLocation} />
      </MapContainer>

      {/* Map Legend */}
      <div className="absolute bottom-4 left-4 z-[1000] rounded-lg bg-black/80 p-4 text-sm text-white backdrop-blur-sm">
        <div className="mb-2 font-bold">Legend</div>
        <div className="mb-1 flex items-center gap-2">
          <div className="h-4 w-4 rounded-full border-2 border-white bg-blue-500"></div>
          <span>Your Location</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded-full border-2 border-white bg-gradient-to-br from-purple-500 to-pink-500"></div>
          <span>Events</span>
        </div>
      </div>

      {/* Event Count */}
      <div className="absolute top-4 left-4 z-[1000] rounded-lg bg-black/80 px-4 py-2 text-sm font-bold text-white backdrop-blur-sm">
        {events.length} Event{events.length !== 1 ? "s" : ""} on Map
      </div>
    </div>
  );
}
