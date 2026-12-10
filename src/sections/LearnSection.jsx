import React from 'react';

/**
 * What You Will Learn: 2x2 rounded editorial cards mixing bespoke WebP stills
 * (Cards 01 & 04) and real code-built product UI mini-cards (Cards 02 & 03).
 */
export default function LearnSection() {
  return (
    <section id="learn" className="section" aria-labelledby="learn-heading">
      <div className="container">
        <header className="section__head section__head--center" data-reveal>
          <p className="eyebrow">Curriculum</p>
          <h2 id="learn-heading" className="editorial-title section__title">
            Four habits of <em className="serif-italic">careful</em> bug hunters.
          </h2>
          <p className="editorial-sub">
            Short, visual lessons backed by real static analysis in the lab below.
          </p>
        </header>

        <div className="learn-grid">
          <article className="learn-card" data-reveal>
            <div>
              <span className="learn-card__num">01</span>
              <h3 className="learn-card__title">Syntax &amp; Parser Traps</h3>
              <p className="learn-card__copy">
                Catch broken structure, shadowed bindings, and risky defaults before a test suite runs.
              </p>
            </div>
            <div className="learn-visual-img-wrap">
              <img
                src="/assets/images/learn-syntax-800.webp"
                srcSet="/assets/images/learn-syntax-800.webp 800w, /assets/images/learn-syntax-1600.webp 1600w"
                sizes="(max-width: 767px) 92vw, 44vw"
                alt="Minimal alabaster and charcoal geometric blocks beside a sage glass prism representing structured syntax parsing"
                loading="lazy"
                decoding="async"
                className="learn-visual-img"
              />
              <div className="learn-visual-tint" aria-hidden="true" />
            </div>
          </article>

          <article className="learn-card" data-reveal>
            <div>
              <span className="learn-card__num">02</span>
              <h3 className="learn-card__title">Evidence Trail Debugging</h3>
              <p className="learn-card__copy">
                Follow numbered line-by-line steps from where a risky value appears to where it crashes.
              </p>
            </div>
            <div className="mini-ui" aria-label="Sample evidence trail preview">
              <div className="mini-ui__step">
                <span className="mini-ui__line">Line 3</span>
                <span>users.get(user_id) can return None</span>
              </div>
              <div className="mini-ui__step">
                <span className="mini-ui__line">Line 4</span>
                <span>user.name accessed without a None guard</span>
              </div>
              <div className="mini-ui__step">
                <span className="mini-ui__line">Note</span>
                <span>Check caller guarantees before editing</span>
              </div>
            </div>
          </article>

          <article className="learn-card" data-reveal>
            <div>
              <span className="learn-card__num">03</span>
              <h3 className="learn-card__title">Diff &amp; Regression Hunting</h3>
              <p className="learn-card__copy">
                Compare two versions to confirm which findings closed and whether new bugs appeared.
              </p>
            </div>
            <div className="mini-ui" aria-label="Sample diff comparison preview">
              <div className="mini-diff">
                <div className="mini-diff__pane mini-diff__pane--bad">
                  <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>− Before</div>
                  <div>gets(name);</div>
                  <div>malloc(10 * sizeof(int))</div>
                </div>
                <div className="mini-diff__pane mini-diff__pane--good">
                  <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>+ After</div>
                  <div>fgets(name, 16, stdin);</div>
                  <div>free(scores);</div>
                </div>
              </div>
            </div>
          </article>

          <article className="learn-card" data-reveal>
            <div>
              <span className="learn-card__num">04</span>
              <h3 className="learn-card__title">Bug Bounty Foundations</h3>
              <p className="learn-card__copy">
                Spot hardcoded secrets, unsafe memory calls, and false alarms with calm, honest reporting.
              </p>
            </div>
            <div className="learn-visual-img-wrap">
              <img
                src="/assets/images/learn-bounty-800.webp"
                srcSet="/assets/images/learn-bounty-800.webp 800w, /assets/images/learn-bounty-1600.webp 1600w"
                sizes="(max-width: 767px) 92vw, 44vw"
                alt="Sage green and brushed brass inspection loupe resting on layered glass over warm paper representing careful security review"
                loading="lazy"
                decoding="async"
                className="learn-visual-img"
              />
              <div className="learn-visual-tint" aria-hidden="true" />
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
