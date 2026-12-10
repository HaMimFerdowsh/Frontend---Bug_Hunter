import React from 'react';
import { STRIP_ITEMS } from '../data/content.js';

/**
 * Hero with soft blurred full-bleed backdrop, italic-emphasis serif headline,
 * and slow marquee strip of real supported languages and static checks.
 */
export default function HeroSection({ onNavigate }) {
  const repeatedItems = [...STRIP_ITEMS, ...STRIP_ITEMS];

  return (
    <>
      <section id="home" className="hero" aria-labelledby="hero-heading">
        <div className="hero__backdrop" aria-hidden="true">
          <img
            src="/assets/images/hero-bg-1600.webp"
            srcSet="/assets/images/hero-bg-800.webp 800w, /assets/images/hero-bg-1600.webp 1600w"
            sizes="100vw"
            alt=""
            decoding="async"
            className="hero__backdrop-img"
          />
          <div className="hero__backdrop-veil" />
        </div>

        <div className="container hero__inner">
          <p className="eyebrow">Student Bug-Finding Lab</p>
          <h1 id="hero-heading" className="editorial-title hero__title">
            Your <em className="serif-italic">quiet</em> space to learn how bugs hide.
          </h1>
          <p className="editorial-sub hero__sub">
            Practice software testing, trace debugging evidence, and build bug bounty instincts in a safe, sandboxed space.
          </p>
          <div className="hero__actions">
            <a
              href="#lab"
              onClick={(e) => { e.preventDefault(); onNavigate?.('#lab'); }}
              className="btn btn-primary"
            >
              Open Live Lab
            </a>
            <a
              href="#lab"
              onClick={(e) => { e.preventDefault(); onNavigate?.('#lab'); }}
              className="btn btn-secondary"
            >
              Try Bug Studio
            </a>
          </div>
        </div>
      </section>

      <div className="tool-strip" aria-label="Supported languages and analysis modes">
        <div className="tool-strip__track">
          {repeatedItems.map((item, idx) => (
            <span key={`${item}-${idx}`} className="tool-strip__item">
              <span className="tool-strip__dot" aria-hidden="true" />
              {item}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
