import React, { useState } from 'react';
import { NAV_ITEMS } from '../data/content.js';

/** Minimal translucent header matching the calm editorial palette. */
export default function Navbar({
  backendStatus,
  bangla,
  onToggleBangla,
  onOpenHistory,
  onOpenSettings,
  onNavigate,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const statusText =
    backendStatus === 'online'
      ? 'Lab API online'
      : backendStatus === 'offline'
        ? 'Lab API offline'
        : 'Checking API';

  const handleLink = (e, href) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate?.(href);
  };

  return (
    <header className="site-nav">
      <div className="container site-nav__inner">
        <a href="#home" onClick={(e) => handleLink(e, '#home')} className="brand-mark">
          <span className="brand-mark__dot" aria-hidden="true" />
          <span>Bug Hunter</span>
        </a>

        <nav aria-label="Primary navigation">
          <ul className="nav-links">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={(e) => handleLink(e, item.href)}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav-actions">
          <span className="status-pill" role="status" aria-live="polite">
            <span
              className={`status-dot ${
                backendStatus === 'online'
                  ? 'status-dot--online'
                  : backendStatus === 'offline'
                    ? 'status-dot--offline'
                    : ''
              }`}
              aria-hidden="true"
            />
            <span>{statusText}</span>
          </span>

          <div className="nav-desktop-tools">
            <button
              type="button"
              onClick={onToggleBangla}
              aria-pressed={bangla}
              className="btn btn-secondary btn-sm"
            >
              {bangla ? 'বাংলা ON' : 'EN / বাংলা'}
            </button>
            <button type="button" onClick={onOpenHistory} className="btn btn-secondary btn-sm">
              History
            </button>
            <button type="button" onClick={onOpenSettings} className="btn btn-secondary btn-sm">
              Rules
            </button>
          </div>

          <button
            type="button"
            className="nav-menu-btn"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span aria-hidden="true">{menuOpen ? '✕' : '≡'}</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="mobile-nav-drawer" className="mobile-drawer">
          <ul className="mobile-drawer__links">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={(e) => handleLink(e, item.href)}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mobile-drawer__tools">
            <button
              type="button"
              onClick={onToggleBangla}
              aria-pressed={bangla}
              className="btn btn-secondary btn-sm"
            >
              {bangla ? 'বাংলা ON' : 'EN / বাংলা'}
            </button>
            <button
              type="button"
              onClick={() => { setMenuOpen(false); onOpenHistory(); }}
              className="btn btn-secondary btn-sm"
            >
              History
            </button>
            <button
              type="button"
              onClick={() => { setMenuOpen(false); onOpenSettings(); }}
              className="btn btn-secondary btn-sm"
            >
              Rules
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
