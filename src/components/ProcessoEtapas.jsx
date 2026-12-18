import React, { useEffect, useRef, useState } from 'react';
import { assinarScrollSuave, scrollSuaveY } from '../lib/scroll-suave.js';
import { PROCESS } from '../data/site.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));

/**
 * ProcessoEtapas — 4 etapas com trilho progressivo contínuo no scroll (FluxOn: fluxo num sentido só,
 * reagindo à descida com suavidade) e numeração tabular (Jakub Krehel).
 */
export function ProcessoEtapas() {
  const listRef = useRef(null);
  const railFillRef = useRef(null);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const listEl = listRef.current;
    if (!listEl) return undefined;

    let topDoc = 0;
    let height = 1;
    let vh = document.documentElement.clientHeight || 800;
    let lastStep = 0;

    function measure() {
      const rect = listEl.getBoundingClientRect();
      topDoc = rect.top + (window.scrollY || window.pageYOffset || 0);
      height = Math.max(1, rect.height);
      vh = document.documentElement.clientHeight || 800;
    }

    function update(scrollY) {
      const start = topDoc - vh * 0.68;
      const end = topDoc + height - vh * 0.42;
      const progress = clamp01((scrollY - start) / Math.max(1, end - start));

      if (railFillRef.current) {
        railFillRef.current.style.transform = `scaleY(${progress.toFixed(4)})`;
      }

      const idx = Math.min(
        PROCESS.steps.length - 1,
        Math.floor(progress * PROCESS.steps.length)
      );
      if (idx !== lastStep) {
        lastStep = idx;
        setActiveStep(idx);
      }
    }

    measure();
    update(scrollSuaveY());

    const unsubscribe = assinarScrollSuave((y) => update(y));
    const ro = new ResizeObserver(() => {
      measure();
      update(scrollSuaveY());
    });
    ro.observe(listEl);

    return () => {
      unsubscribe();
      ro.disconnect();
    };
  }, []);

  return (
    <section id="processo" className="process-section">
      <div className="container process-layout">
        <div className="process-intro">
          <span className="eyebrow">{PROCESS.eyebrow}</span>
          <h2 className="section-title">{PROCESS.title}</h2>
          <p className="section-sub hide-mobile">{PROCESS.subtitle}</p>
          <p className="section-sub only-mobile">{PROCESS.bodyMobile}</p>
        </div>

        <div ref={listRef} className="process-timeline">
          <div className="process-rail" aria-hidden="true">
            <div ref={railFillRef} className="process-rail__fill" />
          </div>

          <ol className="process-steps">
            {PROCESS.steps.map((step, i) => (
              <li
                key={step.number}
                className={`process-step glow-card${i <= activeStep ? ' is-reached' : ''}`}
              >
                <span className="process-step__num">{step.number}</span>
                <div className="process-step__body">
                  <h3 className="process-step__title">{step.title}</h3>
                  <p className="process-step__text hide-mobile">{step.text}</p>
                  <p className="process-step__text only-mobile">{step.bodyMobile}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
