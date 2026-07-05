import type { StyleSpecification } from 'maplibre-gl';
import { layers as protomapsLayers, namedFlavor } from '@protomaps/basemaps';
import type { ProviderId, ProviderKind, ProviderMeta } from './types';

/**
 * Central provider registry.
 *
 * To add a new tile/style provider: add one entry to PROVIDER_META and one
 * case in buildStyleForProvider(). Every component in the app (map, switcher,
 * performance panel) reads from this file only - none of them hard-code a
 * provider name, URL, or key.
 */

export const PROVIDER_META: Record<ProviderId, ProviderMeta> = {
  'osm-raster': {
    id: 'osm-raster',
    label: 'OpenStreetMap (raw raster)',
    kind: 'raster',
    requiresKey: false,
    freeTierSummary: 'Free, no key. Community-run tile server, not backed by an SLA.',
    caveats:
      "OSM's tile usage policy explicitly asks that this endpoint not be used for " +
      'production or high-volume traffic - it is meant for evaluation, low-traffic ' +
      'sites, and development. Good baseline for comparison, not a long-term choice.',
  },
  maptiler: {
    id: 'maptiler',
    label: 'MapTiler (vector)',
    kind: 'vector',
    requiresKey: true,
    keyEnvVar: 'NEXT_PUBLIC_MAPTILER_KEY',
    signupUrl: 'https://cloud.maptiler.com/account/keys/',
    freeTierSummary: '100,000 tile requests/mo + 5,000 map sessions/mo, no credit card.',
    caveats: 'Free plan pauses (not overage-bills) once you exceed the monthly quota.',
  },
  stadia: {
    id: 'stadia',
    label: 'Stadia Maps (vector)',
    kind: 'vector',
    requiresKey: true,
    keyEnvVar: 'NEXT_PUBLIC_STADIA_KEY',
    signupUrl: 'https://client.stadiamaps.com/signup/',
    freeTierSummary: 'Free dev tier, credit-based (~2,500 credits/mo), no credit card.',
    caveats: 'Free tier is for development/evaluation/non-commercial use only.',
  },
  protomaps: {
    id: 'protomaps',
    label: 'Protomaps (self-hosted vector)',
    kind: 'vector',
    requiresKey: false,
    freeTierSummary: 'Free & open-source. You host a small extracted .pmtiles file yourself.',
    caveats:
      'No hosted API/key - you generate a PMTiles extract for the area you need ' +
      "(see README) and serve it as a static file. There's no usage cap because " +
      "there's no third-party API in the loop, but you own the hosting/bandwidth.",
  },
};

export const PROVIDER_ORDER: ProviderId[] = ['osm-raster', 'maptiler', 'stadia', 'protomaps'];

export function getProviderKind(id: ProviderId): ProviderKind {
  return PROVIDER_META[id].kind;
}

function readEnvKey(envVar: string | undefined): string {
  if (!envVar) return '';
  // NEXT_PUBLIC_* vars are inlined at build time, so this only works for the
  // exact literal names below - keep the process.env accesses static.
  switch (envVar) {
    case 'NEXT_PUBLIC_MAPTILER_KEY':
      // console.log('key of maptiler is : ', process.env.NEXT_PUBLIC_MAPTILER_KEY);
      return process.env.NEXT_PUBLIC_MAPTILER_KEY ?? '';
    case 'NEXT_PUBLIC_STADIA_KEY':
      // console.log('key of stadia is : ', process.env.NEXT_PUBLIC_STADIA_KEY);
      return process.env.NEXT_PUBLIC_STADIA_KEY ?? '';
    default:
      return '';
  }
}

export interface BuiltStyle {
  /** Either a style URL MapLibre can fetch, or an inline style object. */
  style: string | StyleSpecification;
  /** True if this provider is missing a required key and will not render. */
  missingKey: boolean;
}

const IVORY_COAST_RASTER_STYLE = (): StyleSpecification => ({
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      maxzoom: 19,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [
    {
      id: 'osm-tiles',
      type: 'raster',
      source: 'osm',
    },
  ],
});

const PROTOMAPS_ATTRIBUTION =
  '<a href="https://protomaps.com">Protomaps</a> © <a href="https://openstreetmap.org">OpenStreetMap</a> contributors';

function buildProtomapsStyle(pmtilesUrl: string): StyleSpecification {
  return {
    version: 8,
    glyphs: 'https://protomaps.github.io/basemaps-assets/fonts/{fontstack}/{range}.pbf',
    sprite: 'https://protomaps.github.io/basemaps-assets/sprites/v4/light',
    sources: {
      protomaps: {
        type: 'vector',
        url: `pmtiles://${pmtilesUrl}`,
        attribution: PROTOMAPS_ATTRIBUTION,
      },
    },
    layers: protomapsLayers('protomaps', namedFlavor('light'), { lang: 'fr' }),
  };
}

/**
 * Build (or point to) the MapLibre style for a given provider.
 * Returns missingKey=true when a required env var is empty so the UI can
 * show an inline warning instead of silently failing.
 */
export function buildStyleForProvider(id: ProviderId): BuiltStyle {
  const meta = PROVIDER_META[id];

  switch (id) {
    case 'osm-raster':
      return { style: IVORY_COAST_RASTER_STYLE(), missingKey: false };

    case 'maptiler': {
      const key = readEnvKey(meta.keyEnvVar);
      return {
        style: `https://api.maptiler.com/maps/streets-v2/style.json?key=${key}`,
        missingKey: !key,
      };
    }

    case 'stadia': {
      const key = readEnvKey(meta.keyEnvVar);
      return {
        style: `https://tiles.stadiamaps.com/styles/alidade_smooth.json${
          key ? `?api_key=${key}` : ''
        }`,
        missingKey: !key,
      };
    }

    case 'protomaps': {
      const url = process.env.NEXT_PUBLIC_PROTOMAPS_URL ?? '';
      return { style: buildProtomapsStyle(url), missingKey: !url };
    }

    default: {
      const exhaustiveCheck: never = id;
      throw new Error(`Unknown provider: ${exhaustiveCheck}`);
    }
  }
}
