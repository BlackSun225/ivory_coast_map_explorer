/** Roughly centers on Ivory Coast (Côte d'Ivoire). */
export const IVORY_COAST_CENTER: [number, number] = [-5.5471, 7.5399];
export const IVORY_COAST_ZOOM = 6.4;

/** Loose bounding box around the country, used to keep the initial camera
 * sensible and to bias searches. [west, south, east, north] */
export const IVORY_COAST_BBOX: [number, number, number, number] = [-8.6, 4.2, -2.4, 10.9];

/** Haversine distance in meters between two lng/lat points. */
export function haversineMeters(
  lon1: number,
  lat1: number,
  lon2: number,
  lat2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
