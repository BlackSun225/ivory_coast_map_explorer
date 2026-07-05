import { haversineMeters } from './geo';
import type { AddressDetails, ClickedPoint, NearbyFeature } from './types';

interface NominatimResponse {
  display_name?: string;
  address?: Record<string, string>;
  category?: string;
  type?: string;
  osm_type?: string;
  osm_id?: number;
  error?: string;
}

export async function reverseGeocode(point: ClickedPoint): Promise<AddressDetails> {
  const res = await fetch(`/api/reverse-geocode?lat=${point.lat}&lon=${point.lng}`);
  const data: NominatimResponse = await res.json();

  if (!res.ok || data.error) {
    throw new Error(data.error ?? 'Reverse geocoding failed');
  }

  const addr = data.address ?? {};
  return {
    displayName: data.display_name ?? null,
    road: addr.road,
    neighbourhood: addr.neighbourhood,
    suburb: addr.suburb,
    city: addr.city ?? addr.town ?? addr.village,
    county: addr.county,
    state: addr.state,
    postcode: addr.postcode,
    country: addr.country,
    countryCode: addr.country_code,
    category: data.category,
    type: data.type,
    osmType: data.osm_type,
    osmId: data.osm_id,
    raw: data,
  };
}

interface OverpassResponse {
  features?: Omit<NearbyFeature, 'distanceMeters'>[];
  error?: string;
}

export async function findNearbyFeatures(
  point: ClickedPoint,
  radiusMeters = 75
): Promise<NearbyFeature[]> {
  const res = await fetch(
    `/api/overpass?lat=${point.lat}&lon=${point.lng}&radius=${radiusMeters}`
  );
  const data: OverpassResponse = await res.json();

  if (!res.ok || data.error) {
    throw new Error(data.error ?? 'Overpass query failed');
  }

  return (data.features ?? [])
    .map((f) => ({
      ...f,
      distanceMeters: haversineMeters(point.lng, point.lat, f.lon, f.lat),
    }))
    .sort((a, b) => a.distanceMeters - b.distanceMeters);
}
