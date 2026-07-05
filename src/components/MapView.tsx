'use client';

import { useEffect, useRef } from 'react';
import maplibregl, { Map as MapLibreMap, StyleSpecification } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Protocol } from 'pmtiles';
import { buildStyleForProvider, PROVIDER_META } from '@/lib/providers';
import { IVORY_COAST_CENTER, IVORY_COAST_ZOOM } from '@/lib/geo';
import type { ClickedPoint, PerformanceSample, ProviderId } from '@/lib/types';

let protocolRegistered = false;
/** MapLibre protocols are global - register the pmtiles:// handler exactly
 * once no matter how many times MapView mounts/unmounts. */
function ensurePmtilesProtocol() {
  if (protocolRegistered) return;
  const protocol = new Protocol();
  maplibregl.addProtocol('pmtiles', protocol.tile);
  protocolRegistered = true;
}

/** Substring matcher used to attribute performance-timeline resource entries
 * back to "which provider caused this network request". */
function tileMatcherForProvider(id: ProviderId): (url: string) => boolean {
  switch (id) {
    case 'osm-raster':
      return (url) => url.includes('tile.openstreetmap.org');
    case 'maptiler':
      return (url) => url.includes('maptiler.com');
    case 'stadia':
      return (url) => url.includes('stadiamaps.com');
    case 'protomaps':
      return (url) => url.includes('.pmtiles');
  }
}

interface MapViewProps {
  providerId: ProviderId;
  clickedPoint: ClickedPoint | null;
  onPointClick: (point: ClickedPoint) => void;
  onPerformanceSample: (sample: PerformanceSample) => void;
  onStyleError: (message: string | null) => void;
}

export default function MapView({
  providerId,
  clickedPoint,
  onPointClick,
  onPerformanceSample,
  onStyleError,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const loadStartRef = useRef<number>(0);
  const measuredRef = useRef(false);
  const providerRef = useRef(providerId);

  function recordPerformance(id: ProviderId) {
    const matcher = tileMatcherForProvider(id);
    const entries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    const relevant = entries.filter((e) => matcher(e.name));
    const kb =
      relevant.reduce((sum, e) => sum + (e.transferSize || e.encodedBodySize || 0), 0) / 1024;

    onPerformanceSample({
      providerId: id,
      styleLoadMs: Math.round(performance.now() - loadStartRef.current),
      tileRequestCount: relevant.length,
      approxKbTransferred: Math.round(kb * 10) / 10,
      measuredAt: Date.now(),
    });
  }

  // Initialize the map once.
  useEffect(() => {
    if (!containerRef.current) return;
    ensurePmtilesProtocol();

    const { style, missingKey } = buildStyleForProvider(providerId);
    if (missingKey) {
      onStyleError(
        `${PROVIDER_META[providerId].label} needs an API key/URL - see .env.local.example`
      );
    }

    performance.clearResourceTimings();
    loadStartRef.current = performance.now();
    measuredRef.current = false;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style,
      center: IVORY_COAST_CENTER,
      zoom: IVORY_COAST_ZOOM,
    });

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
    map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');

    map.on('click', (e) => {
      onPointClick({ lng: e.lngLat.lng, lat: e.lngLat.lat });
    });

    map.on('error', (e) => {
      onStyleError(e.error?.message ?? 'Unknown map error');
    });

    map.on('idle', () => {
      if (measuredRef.current) return;
      measuredRef.current = true;
      recordPerformance(providerRef.current);
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // Intentionally run once - provider switches are handled below via setStyle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // React to provider changes by swapping the style on the existing map
  // instance (cheaper than tearing down and rebuilding the whole map).
  useEffect(() => {
    providerRef.current = providerId;
    const map = mapRef.current;
    if (!map) return;

    onStyleError(null);
    const { style, missingKey } = buildStyleForProvider(providerId);
    if (missingKey) {
      onStyleError(
        `${PROVIDER_META[providerId].label} needs an API key/URL - see .env.local.example`
      );
    }

    performance.clearResourceTimings();
    loadStartRef.current = performance.now();
    measuredRef.current = false;
    map.setStyle(style as string | StyleSpecification, { diff: false });
  }, [providerId, onStyleError]);

  // Keep a marker on the last clicked point.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!clickedPoint) {
      markerRef.current?.remove();
      markerRef.current = null;
      return;
    }

    if (!markerRef.current) {
      markerRef.current = new maplibregl.Marker({ color: '#e8792b' });
    }
    markerRef.current.setLngLat([clickedPoint.lng, clickedPoint.lat]).addTo(map);
  }, [clickedPoint]);

  return <div ref={containerRef} style={{ position: 'absolute', inset: 0 }} />;
}
