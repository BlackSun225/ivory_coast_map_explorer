'use client';

import { PROVIDER_META, PROVIDER_ORDER } from '@/lib/providers';
import type { ProviderId } from '@/lib/types';

interface ProviderSwitcherProps {
  value: ProviderId;
  onChange: (id: ProviderId) => void;
}

export default function ProviderSwitcher({ value, onChange }: ProviderSwitcherProps) {
  return (
    <div role="radiogroup" aria-label="Tile provider" style={styles.row}>
      {PROVIDER_ORDER.map((id) => {
        const meta = PROVIDER_META[id];
        const active = id === value;
        return (
          <button
            key={id}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(id)}
            style={{
              ...styles.tab,
              ...(active ? styles.tabActive : undefined),
            }}
          >
            <span
              aria-hidden
              style={{
                ...styles.dot,
                background: meta.kind === 'raster' ? 'var(--color-ink-muted)' : 'var(--color-sun)',
              }}
            />
            <span style={styles.tabLabel}>{meta.label}</span>
            <span style={styles.tabQuota}>{meta.freeTierSummary}</span>
          </button>
        );
      })}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  row: {
    display: 'flex',
    gap: 8,
    flexWrap: 'wrap',
  },
  tab: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 2,
    padding: '8px 12px',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--color-line)',
    background: 'var(--color-surface)',
    cursor: 'pointer',
    minWidth: 168,
    textAlign: 'left',
    transition: 'border-color 120ms ease, box-shadow 120ms ease',
  },
  tabActive: {
    borderColor: 'var(--color-forest)',
    boxShadow: '0 0 0 1px var(--color-forest) inset',
    background: 'var(--color-forest-dim)',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    display: 'inline-block',
    marginBottom: 4,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: 600,
    color: 'var(--color-ink)',
  },
  tabQuota: {
    fontSize: 11,
    color: 'var(--color-ink-muted)',
    lineHeight: 1.3,
  },
};
