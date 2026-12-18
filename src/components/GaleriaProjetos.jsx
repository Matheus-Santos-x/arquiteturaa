import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { GALLERY, buildWhatsAppUrl } from '../data/site.js';

/**
 * GaleriaProjetos — Galeria editorial horizontal inspirada no OH Architecture (Awwwards SOTD)
 * com scroll-snap (E38), espiada visível do próximo card no celular (Jakub Krehel) e brilho E1.
 */
export function GaleriaProjetos() {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const total = GALLERY.items.length;

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    function updateActive() {
      const cards = [...track.querySelectorAll('.gallery-card')];
      if (!cards.length) return;
      const firstLeft = cards[0].offsetLeft;
      const lastLeft = cards[cards.length - 1].offsetLeft;
      const maxScroll = Math.max(1, lastLeft - firstLeft);
      const ratio = Math.max(0, Math.min(1, track.scrollLeft / maxScroll));
      setActiveIndex(Math.round(ratio * (cards.length - 1)));
    }

    track.addEventListener('scroll', updateActive, { passive: true });
    return () => track.removeEventListener('scroll', updateActive);
  }, []);

  function scrollToCard(nextIdx) {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(total - 1, nextIdx));
    const cards = track.querySelectorAll('.gallery-card');
    const target = cards[clamped];
    if (!target) return;
    const firstLeft = cards[0].offsetLeft;
    track.scrollTo({ left: target.offsetLeft - firstLeft, behavior: 'smooth' });
  }

  return (
    <section id="obras" className="gallery-section">
      <div className="container">
        <div className="gallery-header">
          <div className="gallery-header__copy">
            <span className="eyebrow">{GALLERY.eyebrow}</span>
            <h2 className="section-title">{GALLERY.title}</h2>
            <p className="section-sub hide-mobile">{GALLERY.subtitle}</p>
            <p className="section-sub only-mobile">{GALLERY.bodyMobile}</p>
          </div>

          <div className="gallery-controls">
            <span className="gallery-counter" aria-live="polite">
              {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            <div className="gallery-arrows">
              <button
                type="button"
                className="icon-btn"
                onClick={() => scrollToCard(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label="Projeto anterior"
              >
                <ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={() => scrollToCard(activeIndex + 1)}
                disabled={activeIndex === total - 1}
                aria-label="Próximo projeto"
              >
                <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div ref={trackRef} className="gallery-track" aria-label="Galeria de estudos arquitetônicos">
        {GALLERY.items.map((item) => (
          <article key={item.id} className="gallery-card card glow-card">
            <div className="gallery-card__media">
              <img
                src={item.image}
                alt={item.alt}
                width={960}
                height={540}
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="gallery-card__body">
              <div className="gallery-card__meta">
                <span>{item.code}</span>
                <span>{item.category}</span>
              </div>
              <h3 className="gallery-card__title">{item.title}</h3>
              <p className="gallery-card__desc hide-mobile">{item.description}</p>
              <p className="gallery-card__desc only-mobile">{item.bodyMobile}</p>

              <div className="card-cta-wrap">
                <a
                  href={buildWhatsAppUrl(
                    `Olá! Gostei do ${item.code} (${item.title}) no site e quero conversar sobre um projeto.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                >
                  <span>{item.ctaLabel}</span>
                  <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
