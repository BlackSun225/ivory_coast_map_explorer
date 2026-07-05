'use client';

import dynamic from 'next/dynamic';
import { useCallback, useState } from 'react';
import ProviderSwitcher from '@/components/ProviderSwitcher';
import PerformanceStats from '@/components/PerformanceStats';
import LocationPanel from '@/components/LocationPanel';
import { findNearbyFeatures, reverseGeocode } from '@/lib/geocoding';
import type {
  AddressDetails,
  ClickedPoint,
  NearbyFeature,
  PerformanceSample,
  ProviderId,
} from '@/lib/types';

// MapLibre touches `window` on import, so it must never run during SSR.
const MapView = dynamic(() => import('@/components/MapView'), { ssr: false });

export default function Home() {
  const [providerId, setProviderId] = useState<ProviderId>('osm-raster');
  const [styleError, setStyleError] = useState<string | null>(null);

  const [clickedPoint, setClickedPoint] = useState<ClickedPoint | null>(null);
  const [address, setAddress] = useState<AddressDetails | null>(null);
  const [nearby, setNearby] = useState<NearbyFeature[]>([]);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const [performanceSample, setPerformanceSample] = useState<PerformanceSample | null>(null);
  const [performanceHistory, setPerformanceHistory] = useState<PerformanceSample[]>([]);

  const handleProviderChange = useCallback((id: ProviderId) => {
    setProviderId(id);
    setPerformanceSample(null);
  }, []);

  const handlePerformanceSample = useCallback((sample: PerformanceSample) => {
    setPerformanceSample(sample);
    setPerformanceHistory((prev) => [...prev, sample]);
  }, []);

  const handlePointClick = useCallback(async (point: ClickedPoint) => {
    setClickedPoint(point);
    setLookupLoading(true);
    setLookupError(null);
    setAddress(null);
    setNearby([]);

    try {
      const [addr, features] = await Promise.all([
        reverseGeocode(point),
        findNearbyFeatures(point).catch(() => [] as NearbyFeature[]),
      ]);
      setAddress(addr);
      setNearby(features);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Lookup failed');
    } finally {
      setLookupLoading(false);
    }
  }, []);

  return (
    <main style={styles.main}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>Ivory Coast Map Explorer</h1>
          <p style={styles.subtitle}>
            Click the map to inspect a point · switch providers to compare tiles side by side
          </p>
        </div>
        <ProviderSwitcher value={providerId} onChange={handleProviderChange} />
      </header>

      {styleError && <div style={styles.banner}>{styleError}</div>}

      <div style={styles.body}>
        <div style={styles.mapWrap}>
          <MapView
            providerId={providerId}
            clickedPoint={clickedPoint}
            onPointClick={handlePointClick}
            onPerformanceSample={handlePerformanceSample}
            onStyleError={setStyleError}
          />
        </div>

        <aside style={styles.sidebar}>
          {/* <PerformanceStats sample={performanceSample} history={performanceHistory} /> */}
          <LocationPanel
            point={clickedPoint}
            address={address}
            nearby={nearby}
            loading={lookupLoading}
            error={lookupError}
          />
        </aside>
      </div>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  main: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    width: '100vw',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 24,
    padding: '16px 20px',
    borderBottom: '1px solid var(--color-line)',
    background: 'var(--color-surface)',
    flexWrap: 'wrap',
  },
  title: {
    margin: 0,
    fontSize: 18,
    fontWeight: 800,
    color: 'var(--color-forest)',
  },
  subtitle: {
    margin: '4px 0 0',
    fontSize: 13,
    color: 'var(--color-ink-muted)',
  },
  banner: {
    background: '#fdecec',
    color: 'var(--color-danger)',
    padding: '8px 20px',
    fontSize: 13,
    borderBottom: '1px solid var(--color-line)',
  },
  body: {
    flex: 1,
    display: 'flex',
    minHeight: 0,
  },
  mapWrap: {
    position: 'relative',
    flex: 1,
  },
  sidebar: {
    width: 340,
    flexShrink: 0,
    borderLeft: '1px solid var(--color-line)',
    background: 'var(--color-bg)',
    padding: 16,
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    overflowY: 'auto',
  },
};
