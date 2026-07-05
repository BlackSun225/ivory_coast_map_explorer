export type ProviderId = 'osm-raster' | 'maptiler' | 'stadia' | 'protomaps';

export type ProviderKind = 'raster' | 'vector';

/** Everything the UI needs to know about a tile/style provider, independent
 * of how MapLibre actually renders it. Add a new provider by adding one
 * entry to PROVIDERS in providers.ts - nothing else in the app needs to
 * change. */
export interface ProviderMeta {
  id: ProviderId;
  label: string;
  kind: ProviderKind;
  requiresKey: boolean;
  keyEnvVar?: string;
  signupUrl?: string;
  freeTierSummary: string;
  caveats: string;
}

export interface ClickedPoint {
  lng: number;
  lat: number;
}

export interface AddressDetails {
  displayName: string | null;
  road?: string;
  neighbourhood?: string;
  suburb?: string;
  city?: string;
  county?: string;
  state?: string;
  postcode?: string;
  country?: string;
  countryCode?: string;
  category?: string;
  type?: string;
  osmType?: string;
  osmId?: number;
  raw: unknown;
}

export interface NearbyFeature {
  id: number;
  name: string;
  kind: string; // e.g. "amenity=restaurant"
  distanceMeters: number;
  lat: number;
  lon: number;
  tags: Record<string, string>;
}

export interface PerformanceSample {
  providerId: ProviderId;
  styleLoadMs: number | null;
  tileRequestCount: number;
  approxKbTransferred: number;
  measuredAt: number;
}
