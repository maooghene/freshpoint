import { calculateHaversineDistance } from "@/lib/geo";
import { isDefaultLocation, type Coordinates } from "@/lib/coordinates";

/** Cookie that holds the visitor's rounded position, e.g. "7.38,3.95". */
export const LOCATION_COOKIE = "fp_loc";

/** Reads "lat,lng" and returns it only if it is a real position. */
export function parseLocationCookie(
  value: string | undefined | null,
): Coordinates | null {
  if (!value) return null;
  const [latRaw, lngRaw] = value.split(",");
  if (latRaw === undefined || lngRaw === undefined) return null;
  const latitude = Number(latRaw);
  const longitude = Number(lngRaw);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  return { latitude, longitude };
}

/**
 * Distance in km from the visitor to a business. Returns null when the
 * business never set its pin (it still holds the default position), because
 * a distance from a made-up position would be wrong.
 */
export function distanceFromVisitor(
  visitor: Coordinates,
  business: Coordinates,
): number | null {
  if (isDefaultLocation(business)) return null;
  return calculateHaversineDistance(visitor, business);
}

/** "300 m away", "2.3 km away", "48 km away". */
export function formatDistance(km: number): string {
  if (km < 1) return `${Math.max(50, Math.round((km * 1000) / 50) * 50)} m away`;
  if (km < 10) return `${km.toFixed(1)} km away`;
  return `${Math.round(km)} km away`;
}

/** Nearest first; shops without a pin go last. */
export function byDistance(a: number | null, b: number | null): number {
  return (a ?? Infinity) - (b ?? Infinity);
}
