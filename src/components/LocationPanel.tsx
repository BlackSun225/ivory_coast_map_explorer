'use client';

import { useState } from 'react';
import type { AddressDetails, ClickedPoint, NearbyFeature } from '@/lib/types';

interface LocationPanelProps {
  point: ClickedPoint | null;
  address: AddressDetails | null;
  nearby: NearbyFeature[];
  loading: boolean;
  error: string | null;
}

export default function LocationPanel({ point, address, nearby, loading, error }: LocationPanelProps) {
  const [showRaw, setShowRaw] = useState(false);

  if (!point) {
    return (
      <section style={styles.card}>
        <h2 style={styles.heading}>Location details</h2>
        <p style={styles.muted}>Click anywhere on the map to look up that point.</p>
      </section>
    );
  }

  return (
    <section style={styles.card}>
      <h2 style={styles.heading}>Location details</h2>

      <dl style={styles.grid}>
        <dt style={styles.dt}>Latitude</dt>
        <dd style={styles.dd}>{point.lat.toFixed(6)}</dd>
        <dt style={styles.dt}>Longitude</dt>
        <dd style={styles.dd}>{point.lng.toFixed(6)}</dd>
      </dl>

      {loading && <p style={styles.muted}>Looking up address and nearby places…</p>}
      {error && <p style={styles.error}>{error}</p>}

      {address && !loading && (
        <>
          <h3 style={styles.subheading}>Address (Nominatim)</h3>
          <p style={styles.address}>{address.displayName ?? 'No address found for this point.'}</p>
          <dl style={styles.grid}>
            {address.road && (
              <>
                <dt style={styles.dt}>Road</dt>
                <dd style={styles.dd}>{address.road}</dd>
              </>
            )}
            {(address.suburb || address.neighbourhood) && (
              <>
                <dt style={styles.dt}>Area</dt>
                <dd style={styles.dd}>{address.suburb ?? address.neighbourhood}</dd>
              </>
            )}
            {address.city && (
              <>
                <dt style={styles.dt}>City</dt>
                <dd style={styles.dd}>{address.city}</dd>
              </>
            )}
            {address.county && (
              <>
                <dt style={styles.dt}>County</dt>
                <dd style={styles.dd}>{address.county}</dd>
              </>
            )}
            {address.state && (
              <>
                <dt style={styles.dt}>Region</dt>
                <dd style={styles.dd}>{address.state}</dd>
              </>
            )}
            {address.postcode && (
              <>
                <dt style={styles.dt}>Postcode</dt>
                <dd style={styles.dd}>{address.postcode}</dd>
              </>
            )}
            {address.country && (
              <>
                <dt style={styles.dt}>Country</dt>
                <dd style={styles.dd}>
                  {address.country} {address.countryCode ? `(${address.countryCode.toUpperCase()})` : ''}
                </dd>
              </>
            )}
            {address.osmType && (
              <>
                <dt style={styles.dt}>OSM object</dt>
                <dd style={styles.dd}>
                  {address.osmType} #{address.osmId}
                </dd>
              </>
            )}
          </dl>
        </>
      )}

      {!loading && nearby.length > 0 && (
        <>
          <h3 style={styles.subheading}>Nearby named features (Overpass)</h3>
          <ul style={styles.poiList}>
            {nearby.slice(0, 10).map((f) => (
              <li key={f.id} style={styles.poiRow}>
                <div>
                  <div style={styles.poiName}>{f.name}</div>
                  <div style={styles.poiKind}>{f.kind}</div>
                </div>
                <div style={styles.poiDistance}>{Math.round(f.distanceMeters)} m</div>
              </li>
            ))}
          </ul>
        </>
      )}

      {!loading && address && (
        <button style={styles.rawToggle} onClick={() => setShowRaw((v) => !v)}>
          {showRaw ? 'Hide raw Nominatim JSON' : 'Show raw Nominatim JSON'}
        </button>
      )}
      {showRaw && address && (
        <pre style={styles.rawJson}>{JSON.stringify(address.raw, null, 2)}</pre>
      )}
    </section>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-line)',
    borderRadius: 'var(--radius-md)',
    padding: 16,
    overflowY: 'auto',
  },
  heading: {
    margin: '0 0 12px',
    fontSize: 14,
    fontWeight: 700,
  },
  subheading: {
    margin: '16px 0 8px',
    fontSize: 12,
    fontWeight: 700,
    color: 'var(--color-ink-muted)',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  muted: {
    fontSize: 13,
    color: 'var(--color-ink-muted)',
    margin: 0,
  },
  error: {
    fontSize: 13,
    color: 'var(--color-danger)',
  },
  address: {
    fontSize: 13,
    lineHeight: 1.4,
    margin: '0 0 8px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'auto 1fr',
    columnGap: 12,
    rowGap: 6,
    margin: 0,
  },
  dt: {
    fontSize: 12,
    color: 'var(--color-ink-muted)',
  },
  dd: {
    margin: 0,
    fontSize: 12,
    fontFamily: 'var(--font-mono)',
    textAlign: 'right',
  },
  poiList: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  poiRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    borderBottom: '1px solid var(--color-line)',
    paddingBottom: 6,
  },
  poiName: {
    fontSize: 13,
    fontWeight: 600,
  },
  poiKind: {
    fontSize: 11,
    color: 'var(--color-ink-muted)',
    fontFamily: 'var(--font-mono)',
  },
  poiDistance: {
    fontSize: 12,
    fontFamily: 'var(--font-mono)',
    color: 'var(--color-ink-muted)',
    whiteSpace: 'nowrap',
  },
  rawToggle: {
    marginTop: 16,
    background: 'none',
    border: '1px solid var(--color-line)',
    borderRadius: 'var(--radius-sm)',
    padding: '6px 10px',
    fontSize: 12,
    cursor: 'pointer',
    color: 'var(--color-forest)',
  },
  rawJson: {
    marginTop: 10,
    fontSize: 11,
    background: 'var(--color-bg)',
    border: '1px solid var(--color-line)',
    borderRadius: 'var(--radius-sm)',
    padding: 10,
    maxHeight: 260,
    overflow: 'auto',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  },
};
