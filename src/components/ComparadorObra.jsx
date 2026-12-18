import React, { useRef, useState } from 'react';
import { MoveHorizontal, ArrowUpRight } from 'lucide-react';
import { COMPARADOR, buildWhatsAppUrl } from '../data/site.js';

/**
 * ComparadorObra — Efeito E29 (Antes e depois arrastável) da biblioteca receitas-interativas.md.
 * Permite ao visitante arrastar a linha sobre a obra (Terreno × Casa ou Planta 2D × Casa Noturna),
 * com suporte a toque, mouse e teclado (setas esquerda/direita), sem prender a rolagem vertical.
 */
export function ComparadorObra() {
  const [modeIndex, setModeIndex] = useState(0);
  const [pos, setPos] = useState(52);
  const stageRef = useRef(null);
  const draggingRef = useRef(false);

  const mode = COMPARADOR.modes[modeIndex];

  function updateFromClientX(clientX) {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    setPos(Math.max(4, Math.min(96, pct)));
  }

  function onPointerDown(event) {
    draggingRef.current = true;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    updateFromClientX(event.clientX);
  }

  function onPointerMove(event) {
    if (!draggingRef.current) return;
    updateFromClientX(event.clientX);
  }

  function onPointerUp(event) {
    draggingRef.current = false;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  }

  function onKeyDown(event) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setPos((p) => Math.max(4, p - 6));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setPos((p) => Math.min(96, p + 6));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setPos(8);
    } else if (event.key === 'End') {
      event.preventDefault();
      setPos(92);
    }
  }

  return (
    <section id="comparar" className="cover-sheet compare-section">
      <div className="container">
        <div className="compare-head">
          <div>
            <span className="eyebrow">{COMPARADOR.eyebrow}</span>
            <h2 className="section-title">{COMPARADOR.title}</h2>
            <p className="section-sub hide-mobile">{COMPARADOR.subtitle}</p>
            <p className="section-sub only-mobile">{COMPARADOR.bodyMobile}</p>
          </div>

          {COMPARADOR.modes.length > 1 && (
            <div className="compare-tabs" role="tablist" aria-label="Escolher comparação">
              {COMPARADOR.modes.map((m, i) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={modeIndex === i}
                  className={`compare-tab${modeIndex === i ? ' is-active' : ''}`}
                  onClick={() => {
                    setModeIndex(i);
                    setPos(52);
                  }}
                >
                  {m.tab}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="compare-card card glow-card">
          <div
            ref={stageRef}
            className="compare-stage"
            style={{ '--pos': `${pos.toFixed(2)}%` }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <img
              src={mode.afterImage}
              alt={mode.afterAlt}
              width={960}
              height={540}
              className="compare-img"
              draggable={false}
              loading="lazy"
              decoding="async"
            />

            <div className="compare-before" aria-hidden="true">
              <img
                src={mode.beforeImage}
                alt={mode.beforeAlt}
                width={960}
                height={540}
                className="compare-img"
                draggable={false}
                loading="lazy"
                decoding="async"
              />
            </div>

            <span className="compare-badge is-left">{mode.beforeLabel}</span>
            <span className="compare-badge is-right">{mode.afterLabel}</span>

            <div
              className="compare-divider"
              role="slider"
              tabIndex={0}
              aria-label={`Comparar ${mode.beforeLabel} com ${mode.afterLabel}`}
              aria-valuemin={4}
              aria-valuemax={96}
              aria-valuenow={Math.round(pos)}
              onKeyDown={onKeyDown}
            >
              <span className="compare-handle" aria-hidden="true">
                <MoveHorizontal size={18} strokeWidth={1.5} />
              </span>
            </div>
          </div>

          <div className="compare-footer">
            <p className="compare-caption">{mode.caption}</p>
            <div className="compare-cta-wrap">
              <a
                href={buildWhatsAppUrl(COMPARADOR.ctaMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <span>{COMPARADOR.ctaLabel}</span>
                <ArrowUpRight size={18} strokeWidth={1.5} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
