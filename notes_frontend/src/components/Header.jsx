import React from 'react';

/**
 * PUBLIC_INTERFACE
 * Header
 * Displays optional search slot (handled in App via input), theme toggle button, and potential future actions.
 */
export default function Header({ theme, onToggleTheme, query, onQuery }) {
  return (
    <>
      <div className="search" role="search">
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
        </svg>
        <input
          aria-label="Search notes"
          placeholder="Search..."
          value={query}
          onChange={(e) => onQuery?.(e.target.value)}
        />
      </div>
      <button
        className="icon-btn"
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        onClick={onToggleTheme}
        title="Toggle theme"
      >
        {theme === 'light' ? '🌙' : '☀️'}
      </button>
    </>
  );
}
