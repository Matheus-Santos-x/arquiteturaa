import React, { useState } from 'react';
import { Plus, MessageCircle } from 'lucide-react';
import { FAQ, buildWhatsAppUrl } from '../data/site.js';

/**
 * FaqAcordeao — Perguntas frequentes que abrem macio (E37) + CTA de WhatsApp abaixo (Regra 02).
 */
export function FaqAcordeao() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section id="duvidas" className="faq-section">
      <div className="container faq-layout">
        <div className="faq-intro">
          <span className="eyebrow">{FAQ.eyebrow}</span>
          <h2 className="section-title">{FAQ.title}</h2>
        </div>

        <div className="faq-column">
          <div className="faq-list">
            {FAQ.items.map((item, idx) => {
              const isOpen = openIdx === idx;
              const panelId = `faq-panel-${idx}`;
              const btnId = `faq-btn-${idx}`;
              return (
                <div key={item.question} className={`faq-item${isOpen ? ' is-open' : ''}`}>
                  <h3 className="faq-heading">
                    <button
                      id={btnId}
                      type="button"
                      className="faq-trigger"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    >
                      <span>{item.question}</span>
                      <Plus size={18} strokeWidth={1.5} className="faq-icon" aria-hidden="true" />
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    className="faq-panel"
                  >
                    <div className="faq-panel__inner">
                      <p>{item.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="faq-cta-wrap">
            <a
              href={buildWhatsAppUrl(FAQ.ctaMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              <MessageCircle size={18} strokeWidth={1.5} aria-hidden="true" />
              <span>{FAQ.ctaLabel}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
