import React from 'react';

/**
 * PUBLIC_INTERFACE
 * EmptyState
 * Displayed when no note is selected.
 */
export default function EmptyState() {
  return (
    <div className="empty-state" role="note">
      <div style={{ fontSize: 42, marginBottom: 8 }}>🌊</div>
      <div style={{ fontWeight: 700, marginBottom: 6 }}>Welcome to Ocean Notes</div>
      <div style={{ color: 'var(--muted)' }}>
        Select a note from the left or create a new one to begin.
      </div>
    </div>
  );
}
