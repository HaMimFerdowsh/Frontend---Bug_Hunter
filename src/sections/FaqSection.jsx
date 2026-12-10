import React, { useState } from 'react';
import { FAQ_ITEMS } from '../data/content.js';

/** Keyboard-accessible editorial FAQ accordion. */
export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="section" aria-labelledby="faq-heading">
      <div className="container faq-layout">
        <div data-reveal>
          <p className="eyebrow">Questions</p>
          <h2 id="faq-heading" className="editorial-title section__title">
            Honest <em className="serif-italic">answers</em> before you paste.
          </h2>
          <p className="editorial-sub">
            Everything about safety, secret redaction, and how Bug Hunter helps students verify findings.
          </p>
        </div>

        <div className="faq-list">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            const btnId = `faq-trigger-${idx}`;
            return (
              <div key={item.q} className="faq-item">
                <button
                  id={btnId}
                  type="button"
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                >
                  <span>{item.q}</span>
                  <span className="faq-icon" aria-hidden="true">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {isOpen && (
                  <div id={panelId} role="region" aria-labelledby={btnId} className="faq-panel">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
