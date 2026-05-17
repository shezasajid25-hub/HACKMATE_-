/**
 * Geolocation Utilities
 * Functions for calculating distances and working with coordinates
 */

/**
 * Calculate the distance between two points using the Haversine formula
 *
 * @param lat1 - Latitude of first point
 * @param lon1 - Longitude of first point
 * @param lat2 - Latitude of second point
 * @param lon2 - Longitude of second point
 * @returns Distance in kilometers
 */
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in kilometers

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return Math.round(distance * 100) / 100; // Round to 2 decimal places
}

/**
 * Convert degrees to radians
 */
function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Calculate bounding box coordinates for a given point and radius
 * Useful for database queries to filter locations within a certain distance
 *
 * @param lat - Center latitude
 * @param lon - Center longitude
 * @param radiusKm - Radius in kilometers
 * @returns Bounding box coordinates { minLat, maxLat, minLon, maxLon }
 */
export function getBoundingBox(
  lat: number,
  lon: number,
  radiusKm: number
): {
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
} {
  const latDelta = radiusKm / 111; // 1 degree latitude ≈ 111 km
  const lonDelta = radiusKm / (111 * Math.cos(toRadians(lat)));

  return {
    minLat: lat - latDelta,
    maxLat: lat + latDelta,
    minLon: lon - lonDelta,
    maxLon: lon + lonDelta,
  };
}

/**
 * Check if a point is within a certain radius of another point
 *
 * @param lat1 - Latitude of first point
 * @param lon1 - Longitude of first point
 * @param lat2 - Latitude of second point
 * @param lon2 - Longitude of second point
 * @param radiusKm - Radius in kilometers
 * @returns True if point 2 is within radius of point 1
 */
export function isWithinRadius(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
  radiusKm: number
): boolean {
  const distance = calculateDistance(lat1, lon1, lat2, lon2);
  return distance <= radiusKm;
}

/**
 * Format distance for display
 *
 * @param distanceKm - Distance in kilometers
 * @returns Formatted string (e.g., "5.2 km" or "1,234 km")
 */
export function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m`;
  }

  if (distanceKm < 10) {
    return `${distanceKm.toFixed(1)} km`;
  }

  return `${Math.round(distanceKm).toLocaleString()} km`;
}

/**
 * Get the midpoint between two coordinates
 * Useful for centering maps between two locations
 *
 * @param lat1 - Latitude of first point
 * @param lon1 - Longitude of first point
 * @param lat2 - Latitude of second point
 * @param lon2 - Longitude of second point
 * @returns Midpoint coordinates { lat, lon }
 */
export function getMidpoint(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): { lat: number; lon: number } {
  const dLon = toRadians(lon2 - lon1);

  const lat1Rad = toRadians(lat1);
  const lat2Rad = toRadians(lat2);
  const lon1Rad = toRadians(lon1);

  const bx = Math.cos(lat2Rad) * Math.cos(dLon);
  const by = Math.cos(lat2Rad) * Math.sin(dLon);

  const lat3Rad = Math.atan2(
    Math.sin(lat1Rad) + Math.sin(lat2Rad),
    Math.sqrt((Math.cos(lat1Rad) + bx) * (Math.cos(lat1Rad) + bx) + by * by)
  );

  const lon3Rad = lon1Rad + Math.atan2(by, Math.cos(lat1Rad) + bx);

  return {
    lat: lat3Rad * (180 / Math.PI),
    lon: lon3Rad * (180 / Math.PI),
  };
}

/**
 * Validate coordinates
 *
 * @param lat - Latitude
 * @param lon - Longitude
 * @returns True if coordinates are valid
 */
export function isValidCoordinates(lat: number, lon: number): boolean {
  return lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
}

/**
 * Sort locations by distance from a reference point
 *
 * @param locations - Array of locations with lat/lon
 * @param refLat - Reference latitude
 * @param refLon - Reference longitude
 * @returns Sorted array with distance property added
 */
export function sortByDistance<T extends { latitude: number | null; longitude: number | null }>(
  locations: T[],
  refLat: number,
  refLon: number
): (T & { distance: number | null })[] {
  return locations
    .map((location) => ({
      ...location,
      distance:
        location.latitude !== null && location.longitude !== null
          ? calculateDistance(refLat, refLon, location.latitude, location.longitude)
          : null,
    }))
    .sort((a, b) => {
      if (a.distance === null) return 1;
      if (b.distance === null) return -1;
      return a.distance - b.distance;
    });
}

/**
 * Filter locations within a radius
 *
 * @param locations - Array of locations with lat/lon
 * @param refLat - Reference latitude
 * @param refLon - Reference longitude
 * @param radiusKm - Radius in kilometers
 * @returns Filtered array of locations within radius
 */
export function filterByRadius<T extends { latitude: number | null; longitude: number | null }>(
  locations: T[],
  refLat: number,
  refLon: number,
  radiusKm: number
): T[] {
  return locations.filter((location) => {
    if (location.latitude === null || location.longitude === null) {
      return false;
    }
    return isWithinRadius(refLat, refLon, location.latitude, location.longitude, radiusKm);
  });
}
