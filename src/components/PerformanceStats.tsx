'use client';

import { PROVIDER_META } from '@/lib/providers';
import type { PerformanceSample } from '@/lib/types';

interface PerformanceStatsProps {
  sample: PerformanceSample | null;
  history: PerformanceSample[];
}

export default function PerformanceStats({ sample, history }: PerformanceStatsProps) {
  return (
    <section style={styles.card}>
      <h2 style={styles.heading}>Load performance</h2>
      {!sample ? (
        <p style={styles.muted}>Waiting for the map to finish loading tiles…</p>
      ) : (
        <dl style={styles.grid}>
          <dt style={styles.dt}>Style load time</dt>
          <dd style={styles.dd}>{sample.styleLoadMs} ms</dd>

          <dt style={styles.dt}>Tile/style requests</dt>
          <dd style={styles.dd}>{sample.tileRequestCount}</dd>

          <dt style={styles.dt}>Data transferred (approx.)</dt>
          <dd style={styles.dd}>
            {sample.approxKbTransferred > 0 ? `${sample.approxKbTransferred} KB` : 'n/a*'}
          </dd>
        </dl>
      )}
      <p style={styles.footnote}>
        * Cross-origin tile responses often omit the <code>Timing-Allow-Origin</code> header,
        which hides transfer size from the browser. Request count and load time are always
        accurate; treat KB figures as a lower bound. Open DevTools → Network for exact numbers.
      </p>

      {history.length > 1 && (
        <>
          <h3 style={styles.subheading}>This session</h3>
          <ul style={styles.history}>
            {history
              .slice(-6)
              .reverse()
              .map((h, i) => (
                <li key={`${h.measuredAt}-${i}`} style={styles.historyRow}>
                  <span>{PROVIDER_META[h.providerId].label}</span>
                  <span style={styles.historyValue}>{h.styleLoadMs} ms</span>
                </li>
              ))}
          </ul>
        </>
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
  grid: {
    display: 'grid',
    gridTemplateColumns: 'auto auto',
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
    justifySelf: 'end',
  },
  footnote: {
    fontSize: 11,
    color: 'var(--color-ink-muted)',
    marginTop: 12,
    lineHeight: 1.4,
  },
  history: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  historyRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 12,
  },
  historyValue: {
    fontFamily: 'var(--font-mono)',
    color: 'var(--color-ink-muted)',
  },
};
