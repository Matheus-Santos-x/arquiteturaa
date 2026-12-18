import React, { useEffect, useRef } from 'react';
import { assinarScrollSuave, scrollSuaveY } from '../lib/scroll-suave.js';
import { MANIFESTO } from '../data/site.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));

/**
 * ManifestoReveal — Seção obrigatória de Tagline Reveal palavra por palavra (AI Design B11 + E5)
 * seguida pelos 3 pilares arquitetônicos.
 * Mantém todo o texto acessível e visível no DOM sem depender de JS; o scroll apenas pinta as palavras.
 */
export function ManifestoReveal() {
  const sectionRef = useRef(null);
  const taglineRef = useRef(null);
  const wordRefs = useRef([]);

  const words = MANIFESTO.tagline.split(/\s+/);

  useEffect(() => {
    const taglineEl = taglineRef.current;
    if (!taglineEl) return undefined;

    let topDoc = 0;
    let height = 1;
    let vh = window.innerHeight || 800;

    function measure() {
      const rect = taglineEl.getBoundingClientRect();
      topDoc = rect.top + (window.scrollY || window.pageYOffset || 0);
      height = Math.max(1, rect.height);
      vh = document.documentElement.clientHeight || 800;
    }

    function paint(scrollY) {
      // Começa a revelar quando o topo entra em ~82% da tela e termina perto de ~36%
      const start = topDoc - vh * 0.82;
      const end = topDoc + height - vh * 0.42;
      const progress = clamp01((scrollY - start) / Math.max(1, end - start));

      const total = wordRefs.current.length;
      const overlap = 2.4;
      for (let i = 0; i < total; i++) {
        const span = wordRefs.current[i];
        if (!span) continue;
        const r = clamp01((progress * (total + overlap) - i) / overlap);
        const eased = 1 - Math.pow(1 - r, 3);
        const opacity = 0.24 + eased * 0.76;
        span.style.opacity = opacity.toFixed(3);
      }
    }

    measure();
    paint(scrollSuaveY());

    const unsubscribe = assinarScrollSuave((y) => paint(y));
    const ro = new ResizeObserver(() => {
      measure();
      paint(scrollSuaveY());
    });
    ro.observe(taglineEl);

    return () => {
      unsubscribe();
      ro.disconnect();
    };
  }, [words.length]);

  return (
    <section id="visao" ref={sectionRef} className="manifesto-section">
      <div className="container">
        <div className="manifesto-head">
          <span className="eyebrow">{MANIFESTO.eyebrow}</span>
          <h2 ref={taglineRef} className="manifesto-tagline" aria-label={MANIFESTO.tagline}>
            {words.map((word, idx) => (
              <React.Fragment key={`${word}-${idx}`}>
                <span
                  ref={(el) => {
                    wordRefs.current[idx] = el;
                  }}
                  className="manifesto-word"
                  aria-hidden="true"
                >
                  {word}
                </span>
                {idx < words.length - 1 ? ' ' : null}
              </React.Fragment>
            ))}
          </h2>
          <p className="manifesto-intro hide-mobile">{MANIFESTO.intro}</p>
          <p className="manifesto-intro only-mobile">{MANIFESTO.bodyMobile}</p>
        </div>

        <div className="pillars-grid">
          {MANIFESTO.pillars.map((pillar) => (
            <article key={pillar.index} className="pillar-card glow-card">
              <span className="pillar-index">{pillar.index}</span>
              <h3 className="pillar-title">{pillar.title}</h3>
              <p className="pillar-text hide-mobile">{pillar.text}</p>
              <p className="pillar-text only-mobile">{pillar.bodyMobile}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
