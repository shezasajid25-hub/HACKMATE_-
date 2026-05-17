import {
  calculateDistance,
  getBoundingBox,
  isWithinRadius,
  formatDistance,
  getMidpoint,
  isValidCoordinates,
  sortByDistance,
  filterByRadius,
} from "../geolocation";
import { describe, it, expect } from "@jest/globals";

describe("Geolocation Utilities", () => {
  describe("calculateDistance", () => {
    it("should calculate distance between two points correctly", () => {
      // New York to Los Angeles (approx 3944 km)
      const distance = calculateDistance(40.7128, -74.006, 34.0522, -118.2437);
      expect(distance)?.toBeGreaterThan(3900);
      expect(distance)?.toBeLessThan(4000);
    });

    it("should return 0 for same coordinates", () => {
      const distance = calculateDistance(40.7128, -74.006, 40.7128, -74.006);
      expect(distance)?.toBe(0);
    });

    it("should calculate short distances accurately", () => {
      // Two points very close together
      const distance = calculateDistance(40.7128, -74.006, 40.7138, -74.007);
      expect(distance)?.toBeLessThan(1);
      expect(distance)?.toBeGreaterThan(0);
    });
  });

  describe("getBoundingBox", () => {
    it("should return correct bounding box", () => {
      const box = getBoundingBox(40.7128, -74.006, 10);

      expect(box?.minLat)?.toBeLessThan(40.7128);
      expect(box?.maxLat)?.toBeGreaterThan(40.7128);
      expect(box?.minLon)?.toBeLessThan(-74.006);
      expect(box?.maxLon)?.toBeGreaterThan(-74.006);
    });

    it("should create larger box for larger radius", () => {
      const smallBox = getBoundingBox(40.7128, -74.006, 10);
      const largeBox = getBoundingBox(40.7128, -74.006, 50);

      expect(largeBox?.maxLat - largeBox?.minLat)?.toBeGreaterThan(
        smallBox?.maxLat - smallBox?.minLat
      );
      expect(largeBox?.maxLon - largeBox?.minLon)?.toBeGreaterThan(
        smallBox?.maxLon - smallBox?.minLon
      );
    });
  });

  describe("isWithinRadius", () => {
    it("should return true for points within radius", () => {
      // Points 5km apart, checking with 10km radius
      const result = isWithinRadius(40.7128, -74.006, 40.7578, -73.9855, 10);
      expect(result)?.toBe(true);
    });

    it("should return false for points outside radius", () => {
      // New York to Los Angeles, checking with 100km radius
      const result = isWithinRadius(40.7128, -74.006, 34.0522, -118.2437, 100);
      expect(result)?.toBe(false);
    });

    it("should return true for same point", () => {
      const result = isWithinRadius(40.7128, -74.006, 40.7128, -74.006, 1);
      expect(result)?.toBe(true);
    });
  });

  describe("formatDistance", () => {
    it("should format distances less than 1km in meters", () => {
      expect(formatDistance(0.5))?.toBe("500 m");
      expect(formatDistance(0.123))?.toBe("123 m");
    });

    it("should format distances less than 10km with one decimal", () => {
      expect(formatDistance(5.234))?.toBe("5.2 km");
      expect(formatDistance(9.876))?.toBe("9.9 km");
    });

    it("should format large distances as rounded km", () => {
      expect(formatDistance(123.456))?.toBe("123 km");
      expect(formatDistance(1234.567))?.toBe("1,235 km");
    });
  });

  describe("getMidpoint", () => {
    it("should calculate midpoint between two coordinates", () => {
      const midpoint = getMidpoint(40.7128, -74.006, 34.0522, -118.2437);

      // Midpoint should be between the two points
      expect(midpoint?.lat)?.toBeGreaterThan(34.0522);
      expect(midpoint?.lat)?.toBeLessThan(40.7128);
      expect(midpoint?.lon)?.toBeGreaterThan(-118.2437);
      expect(midpoint?.lon)?.toBeLessThan(-74.006);
    });

    it("should return same point for identical coordinates", () => {
      const midpoint = getMidpoint(40.7128, -74.006, 40.7128, -74.006);

      expect(midpoint?.lat)?.toBeCloseTo(40.7128, 4);
      expect(midpoint?.lon)?.toBeCloseTo(-74.006, 4);
    });
  });

  describe("isValidCoordinates", () => {
    it("should validate correct coordinates", () => {
      expect(isValidCoordinates(40.7128, -74.006))?.toBe(true);
      expect(isValidCoordinates(0, 0))?.toBe(true);
      expect(isValidCoordinates(90, 180))?.toBe(true);
      expect(isValidCoordinates(-90, -180))?.toBe(true);
    });

    it("should reject invalid latitude", () => {
      expect(isValidCoordinates(91, 0))?.toBe(false);
      expect(isValidCoordinates(-91, 0))?.toBe(false);
    });

    it("should reject invalid longitude", () => {
      expect(isValidCoordinates(0, 181))?.toBe(false);
      expect(isValidCoordinates(0, -181))?.toBe(false);
    });
  });

  describe("sortByDistance", () => {
    it("should sort locations by distance from reference point", () => {
      const locations = [
        { id: 1, latitude: 40.7578, longitude: -73.9855 }, // ~5km from NYC
        { id: 2, latitude: 34.0522, longitude: -118.2437 }, // LA (~3944km)
        { id: 3, latitude: 40.7128, longitude: -74.006 }, // NYC (0km)
      ];

      const sorted = sortByDistance(locations, 40.7128, -74.006);

      expect(sorted?.[0]?.id)?.toBe(3); // Closest
      expect(sorted?.[1]?.id)?.toBe(1);
      expect(sorted?.[2]?.id)?.toBe(2); // Farthest
      expect(sorted?.[0]?.distance)?.toBe(0);
    });

    it("should handle null coordinates", () => {
      const locations = [
        { id: 1, latitude: 40.7578, longitude: -73.9855 },
        { id: 2, latitude: null, longitude: null },
      ];

      const sorted = sortByDistance(locations, 40.7128, -74.006);

      expect(sorted?.[0]?.id)?.toBe(1);
      expect(sorted?.[1]?.id)?.toBe(2);
      expect(sorted?.[1]?.distance)?.toBeNull();
    });
  });

  describe("filterByRadius", () => {
    it("should filter locations within radius", () => {
      const locations = [
        { id: 1, latitude: 40.7578, longitude: -73.9855 }, // ~5km
        { id: 2, latitude: 34.0522, longitude: -118.2437 }, // ~3944km
        { id: 3, latitude: 40.7128, longitude: -74.006 }, // 0km
      ];

      const filtered = filterByRadius(locations, 40.7128, -74.006, 10);

      expect(filtered)?.toHaveLength(2);
      expect(filtered?.map((l) => l?.id))?.toContain(1);
      expect(filtered?.map((l) => l?.id))?.toContain(3);
      expect(filtered?.map((l) => l?.id))?.not?.toContain(2);
    });

    it("should exclude locations with null coordinates", () => {
      const locations = [
        { id: 1, latitude: 40.7578, longitude: -73.9855 },
        { id: 2, latitude: null, longitude: null },
      ];

      const filtered = filterByRadius(locations, 40.7128, -74.006, 10);

      expect(filtered)?.toHaveLength(1);
      expect(filtered?.[0]?.id)?.toBe(1);
    });

    it("should return empty array when no locations within radius", () => {
      const locations = [{ id: 1, latitude: 34.0522, longitude: -118.2437 }];

      const filtered = filterByRadius(locations, 40.7128, -74.006, 10);

      expect(filtered)?.toHaveLength(0);
    });
  });
});
