import React from 'react';

const styles = {
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '2px 8px',
    borderRadius: '12px',
    fontSize: '11px',
    fontWeight: '500',
    backgroundColor: '#1e293b',
    color: '#94a3b8',
    border: '1px solid #334155',
    whiteSpace: 'nowrap',
  },
};

export function PageBadge({ pageStart, pageEnd }) {
  const label = pageStart === pageEnd ? `p. ${pageStart}` : `pp. ${pageStart}–${pageEnd}`;
  return <span style={styles.badge}>{label}</span>;
}
