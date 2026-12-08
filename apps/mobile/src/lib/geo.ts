const EARTH_RADIUS_M = 6_371_008.8;

export type LatLng = { lat: number; lng: number };

/** Great-circle distance in metres. */
export function haversineMeters(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Below this, a difference between two pins is more likely GPS scatter than
 * real movement, so we count it as zero rather than inflating the total.
 */
export const MIN_SEGMENT_METERS = 25;

/**
 * Manual pins are sparse, so we cannot verify the path between two of them.
 * Straight-line distance between consecutive pins is therefore a *lower bound*
 * on distance walked, and the UI labels it as approximate. We do not scale it
 * up by a road-winding factor — inventing distance on a pilgrimage record would
 * be worse than under-reporting it.
 */
export function chainDistanceMeters(points: LatLng[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const seg = haversineMeters(points[i - 1], points[i]);
    if (seg >= MIN_SEGMENT_METERS) total += seg;
  }
  return total;
}

/** Metres → a short display string. Sub-km shows metres; above shows one decimal. */
export function formatDistance(meters: number): string {
  if (!Number.isFinite(meters) || meters <= 0) return '0';
  if (meters < 1000) return `${Math.round(meters)} m`;
  const km = meters / 1000;
  return km < 100 ? km.toFixed(1) : String(Math.round(km));
}

/** Just the kilometre number, for stat tiles that render their own unit. */
export function toKm(meters: number): string {
  const km = (meters || 0) / 1000;
  if (km === 0) return '0';
  return km < 100 ? km.toFixed(1) : String(Math.round(km));
}

/** Degrees-minutes display, mainly for the "is this pin sane?" check. */
export function formatLatLng(p: LatLng): string {
  const ns = p.lat >= 0 ? 'N' : 'S';
  const ew = p.lng >= 0 ? 'E' : 'W';
  return `${Math.abs(p.lat).toFixed(5)}° ${ns}, ${Math.abs(p.lng).toFixed(5)}° ${ew}`;
}

/** Bounding box of a set of points, padded so markers are not flush to the edge. */
export function boundsOf(points: LatLng[], padDegrees = 0.02) {
  if (points.length === 0) return null;
  let minLat = points[0].lat;
  let maxLat = points[0].lat;
  let minLng = points[0].lng;
  let maxLng = points[0].lng;
  for (const p of points) {
    minLat = Math.min(minLat, p.lat);
    maxLat = Math.max(maxLat, p.lat);
    minLng = Math.min(minLng, p.lng);
    maxLng = Math.max(maxLng, p.lng);
  }
  return {
    /** `[west, south, east, north]` — the flat GeoJSON-RFC order MapLibre wants. */
    bbox: [
      minLng - padDegrees,
      minLat - padDegrees,
      maxLng + padDegrees,
      maxLat + padDegrees,
    ] as [number, number, number, number],
    center: [(minLng + maxLng) / 2, (minLat + maxLat) / 2] as [number, number],
  };
}

/** Accuracy buckets drive the colour and warning text on the pin button. */
export function accuracyQuality(accuracyM: number | null): 'good' | 'fair' | 'poor' {
  if (accuracyM == null) return 'poor';
  if (accuracyM <= 30) return 'good';
  if (accuracyM <= 100) return 'fair';
  return 'poor';
}
