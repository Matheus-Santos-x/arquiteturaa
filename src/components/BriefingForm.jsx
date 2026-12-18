import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SeletorProprio } from './SeletorProprio.jsx';
import { BRIEFING, BRAND, buildWhatsAppUrl } from '../data/site.js';

/**
 * BriefingForm — Formulário de agendamento/briefing com SeletorProprio (sem <select> nativo),
 * grid minmax(0, 1fr), campos 16px (sem zoom no iOS) e mensagem pronta para o WhatsApp.
 */
export function BriefingForm() {
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [projectType, setProjectType] = useState(BRIEFING.projectTypes[0]);
  const [stage, setStage] = useState(BRIEFING.stages[0]);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError('Informe seu nome para prepararmos a mensagem.');
      return;
    }
    setError('');
    const lines = [
      `Olá, ${BRAND.name}! Meu nome é ${name.trim()}.`,
      `Tipo de projeto: ${projectType}.`,
      `Momento atual: ${stage}.`,
      city.trim() ? `Cidade / região: ${city.trim()}.` : null,
      notes.trim() ? `Detalhes: ${notes.trim()}` : null,
    ].filter(Boolean);

    window.open(buildWhatsAppUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
  }

  return (
    <section id="briefing" className="briefing-section">
      <div className="container briefing-grid">
        <div className="briefing-copy">
          <span className="eyebrow">{BRIEFING.eyebrow}</span>
          <h2 className="section-title">{BRIEFING.title}</h2>
          <p className="section-sub hide-mobile">{BRIEFING.subtitle}</p>
          <p className="section-sub only-mobile">{BRIEFING.bodyMobile}</p>

          <dl className="briefing-meta">
            <div>
              <dt>Atendimento</dt>
              <dd>{BRAND.city}</dd>
            </div>
            <div>
              <dt>Estúdio</dt>
              <dd>{BRAND.address}</dd>
            </div>
          </dl>
        </div>

        <form className="briefing-form card" onSubmit={handleSubmit} noValidate>
          <div className="field-row">
            <div className="field">
              <label htmlFor="briefing-name" className="field__label">
                Seu nome
              </label>
              <input
                id="briefing-name"
                type="text"
                className="field__input"
                placeholder="Ex.: Mariana Silva"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                aria-invalid={Boolean(error)}
              />
            </div>

            <div className="field">
              <label htmlFor="briefing-city" className="field__label">
                Cidade ou condomínio
              </label>
              <input
                id="briefing-city"
                type="text"
                className="field__input"
                placeholder="Ex.: Campinas, SP"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
          </div>

          <SeletorProprio
            id="briefing-tipo"
            label="Tipo de projeto"
            options={BRIEFING.projectTypes}
            value={projectType}
            onChange={setProjectType}
          />

          <SeletorProprio
            id="briefing-momento"
            label="Momento atual"
            options={BRIEFING.stages}
            value={stage}
            onChange={setStage}
          />

          <div className="field">
            <label htmlFor="briefing-notes" className="field__label">
              Sobre o terreno ou imóvel (opcional)
            </label>
            <textarea
              id="briefing-notes"
              rows={3}
              className="field__input field__textarea"
              placeholder="Metragem aproximada, estilo desejado ou prazo ideal"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {error && (
            <p className="field__error" role="alert">
              {error}
            </p>
          )}

          <div className="briefing-submit-wrap">
            <button type="submit" className="btn btn-primary btn-full">
              <span>{BRIEFING.submitLabel}</span>
              <ArrowUpRight size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
