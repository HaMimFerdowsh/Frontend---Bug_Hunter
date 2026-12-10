import React from 'react';
import { HOW_IT_WORKS_STEPS } from '../data/content.js';

/** Three calm editorial workflow cards introducing the Live Bug Lab below. */
export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="section" style={{ paddingBottom: '2.5rem', borderBottom: 0 }} aria-labelledby="how-heading">
      <div className="container">
        <header className="section__head" data-reveal>
          <p className="eyebrow">How It Works</p>
          <h2 id="how-heading" className="editorial-title section__title">
            A repeatable <em className="serif-italic">method</em> for every snippet.
          </h2>
          <p className="editorial-sub">
            Inspect code in three steps, then try your own snippets directly in the live workbench below.
          </p>
        </header>

        <div className="steps-grid">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <article key={item.num} className="step-card" data-reveal>
              <span className="step-card__num">{item.num}</span>
              <h3 className="step-card__title">{item.title}</h3>
              <p className="step-card__copy">{item.copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
