import React from 'react';
import { NAV_ITEMS } from '../data/content.js';

/** Calm closing editorial footer with smooth Back-to-Top trigger. */
export default function FooterSection({ onNavigate }) {
  return (
    <footer id="footer" className="footer-section">
      <div className="container">
        <div className="footer-callout" data-reveal>
          <div>
            <p className="eyebrow">Begin Today</p>
            <h2 className="editorial-title footer-callout__title">
              Read code with <em className="serif-italic">sharper</em> eyes.
            </h2>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            <a
              href="#lab"
              onClick={(e) => { e.preventDefault(); onNavigate?.('#lab'); }}
              className="btn btn-primary"
            >
              Open Live Lab
            </a>
            <button
              type="button"
              onClick={() => onNavigate?.('#home')}
              className="btn btn-secondary"
            >
              Back to top ↑
            </button>
          </div>
        </div>

        <div className="footer-bar">
          <ul className="footer-links" aria-label="Footer navigation">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(e) => { e.preventDefault(); onNavigate?.(item.href); }}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="footer-meta">
            <span>Bug Hunter — Student Debugging &amp; Testing Lab</span>
            <span>Contact: [Your contact email here]</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
