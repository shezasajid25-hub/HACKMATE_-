"use client";

import { useState } from "react";
import { X } from "lucide-react";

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

interface EventFiltersProps {
  filters: Filters;
  onFilterChange: (filters: Partial<Filters>) => void;
  userLocation: { lat: number; lng: number } | null;
}

const POPULAR_TAGS = [
  "Web Development",
  "AI/ML",
  "Blockchain",
  "Mobile",
  "IoT",
  "Cybersecurity",
  "Game Development",
  "Data Science",
  "Cloud Computing",
  "DevOps",
];

const RADIUS_OPTIONS = [10, 25, 50, 100, 250, 500];

export default function EventFilters({ filters, onFilterChange, userLocation }: EventFiltersProps) {
  const [customCity, setCustomCity] = useState("");

  const toggleTag = (tag: string) => {
    const newTags = filters.tags.includes(tag)
      ? filters.tags.filter((t) => t !== tag)
      : [...filters.tags, tag];
    onFilterChange({ tags: newTags });
  };

  const handleCityAdd = () => {
    if (customCity.trim()) {
      onFilterChange({ city: customCity.trim() });
      setCustomCity("");
    }
  };

  return (
    <div className="space-y-6 rounded-lg border border-white/20 bg-white/10 p-6 backdrop-blur-sm">
      {/* City Filter */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-300">City</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={customCity}
            onChange={(e) => setCustomCity(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleCityAdd()}
            placeholder="Enter city name..."
            className="flex-1 rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:outline-none"
          />
          <button
            onClick={handleCityAdd}
            className="rounded-lg bg-purple-600 px-4 py-2 text-white transition-colors hover:bg-purple-700"
          >
            Set
          </button>
        </div>
        {filters.city && (
          <div className="mt-2 flex items-center gap-2 text-sm text-gray-300">
            <span>Current: {filters.city}</span>
            <button
              onClick={() => onFilterChange({ city: "" })}
              className="text-red-400 hover:text-red-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Date Range */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-300">Start Date</label>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => onFilterChange({ startDate: e.target.value })}
            className="w-full rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-white focus:ring-2 focus:ring-purple-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-300">End Date</label>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => onFilterChange({ endDate: e.target.value })}
            className="w-full rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-white focus:ring-2 focus:ring-purple-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Distance Radius */}
      {userLocation && (
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-300">
            Distance Radius: {filters.radius} km
          </label>
          <input
            type="range"
            min="10"
            max="500"
            step="10"
            value={filters.radius}
            onChange={(e) => onFilterChange({ radius: parseInt(e.target.value) })}
            className="slider h-2 w-full cursor-pointer appearance-none rounded-lg bg-white/20"
          />
          <div className="mt-1 flex justify-between text-xs text-gray-400">
            {RADIUS_OPTIONS.map((r) => (
              <button
                key={r}
                onClick={() => onFilterChange({ radius: r })}
                className={`hover:text-white ${filters.radius === r ? "font-bold text-purple-400" : ""}`}
              >
                {r}km
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tags */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-300">Tags</label>
        <div className="flex flex-wrap gap-2">
          {POPULAR_TAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => toggleTag(tag)}
              className={`rounded-full px-3 py-1 text-sm transition-colors ${
                filters.tags.includes(tag)
                  ? "bg-purple-600 text-white"
                  : "bg-white/10 text-gray-300 hover:bg-white/20"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
        {filters.tags.length > 0 && (
          <button
            onClick={() => onFilterChange({ tags: [] })}
            className="mt-2 text-sm text-red-400 hover:text-red-300"
          >
            Clear all tags
          </button>
        )}
      </div>

      {/* Clear All Filters */}
      <div className="border-t border-white/10 pt-4">
        <button
          onClick={() =>
            onFilterChange({
              search: "",
              city: "",
              tags: [],
              startDate: "",
              endDate: "",
              radius: 50,
            })
          }
          className="w-full rounded-lg bg-red-600/20 px-4 py-2 text-red-300 transition-colors hover:bg-red-600/30"
        >
          Clear All Filters
        </button>
      </div>
    </div>
  );
}
