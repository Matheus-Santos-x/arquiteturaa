import React, { useEffect, useRef, useState } from 'react';
import { Sun, Sunset, Moon } from 'lucide-react';
import { ESTUDO_SOLAR } from '../data/site.js';
import { assinarScrollSuave, scrollSuaveY } from '../lib/scroll-suave.js';

const MIN_HOUR = 7;
const MAX_HOUR = 21;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smoothstep = (edge0, edge1, x) => {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
};

function formatHour(h) {
  const hrs = Math.floor(h);
  const mins = Math.round((h - hrs) * 60);
  const adjustedHrs = mins === 60 ? hrs + 1 : hrs;
  const adjustedMins = mins === 60 ? 0 : mins;
  return `${String(adjustedHrs).padStart(2, '0')}h${String(adjustedMins).padStart(2, '0')}`;
}

function getSolarState(hour) {
  const norm = clamp01((hour - MIN_HOUR) / (MAX_HOUR - MIN_HOUR));

  // Manhã fresca (07h–10h30) — mantida como aprovada
  const morningMix = clamp01((10.5 - hour) / 3.5);

  // Fim de tarde alaranjado/dourado intenso com pico às 17h20–17h35
  const goldenDist = Math.abs(hour - 17.35) / 2.05;
  const goldenMix = Math.pow(Math.max(0, 1 - goldenDist * goldenDist), 0.85);

  // Crepúsculo azul (obra-fachada-noite) entra suavemente após 17h15 e atinge 100% às 18h40
  const duskMix = smoothstep(17.15, 18.67, hour);

  // Noite profunda (obra-fachada-noite-profunda): escurece continuamente de 18h40 até 20h40–21h00
  // Já bem escuro a partir das 20h00 e céu totalmente preto às 21h00 com luzes, piscina e fogo acesos
  const deepNightMix = smoothstep(18.55, 20.65, hour);

  // Índice geral de noite para UI/tema
  const nightMix = clamp01(duskMix * 0.65 + deepNightMix * 0.35);

  // Posição no arco solar SVG (semi-elipse de x=24 a x=296, topo y=16, base y=64)
  const sunArcT = clamp01((hour - 7) / 11.4); // sol se põe ~18h25
  const angle = Math.PI * (1 - sunArcT);
  const sunX = 160 + Math.cos(angle) * 136;
  const sunY = 64 - Math.sin(angle) * 48;
  const sunAboveHorizon = hour <= 18.5;

  // Ângulo da sombra arquitetônica (-42° manhã -> 0° meio-dia -> +44° fim de tarde)
  const shadowAngle = -42 + norm * 86;

  // Temperatura de cor aproximada (K)
  let kelvinNum = 5600;
  if (hour < 12) {
    kelvinNum = Math.round(4200 + ((hour - 7) / 5) * 1400);
  } else if (hour < 18) {
    kelvinNum = Math.round(5600 - ((hour - 12) / 6) * 2650);
  } else {
    kelvinNum = Math.round(2950 - ((hour - 18) / 3) * 250);
  }
  const kelvin = `${kelvinNum.toLocaleString('pt-BR')} K`;

  // Escolha do preset mais próximo para legenda editorial
  let activePreset = ESTUDO_SOLAR.presets[0];
  let bestDiff = Infinity;
  for (const preset of ESTUDO_SOLAR.presets) {
    const diff = Math.abs(preset.hour - hour);
    if (diff < bestDiff) {
      bestDiff = diff;
      activePreset = preset;
    }
  }

  return {
    norm,
    duskMix,
    deepNightMix,
    nightMix,
    goldenMix,
    morningMix,
    sunX,
    sunY,
    sunAboveHorizon,
    shadowAngle,
    kelvin,
    activePreset,
    isDark: duskMix > 0.55,
    isDeepNight: deepNightMix > 0.5,
  };
}

/**
 * EstudoSolar — Estudo de Luz Solar Interativo (07h -> 21h).
 * Substitui a faixa repetitiva por um instrumento arquitetônico autoral:
 * - Conforme o visitante rola, o dia desliza suavemente de manhã para fim de tarde;
 * - Ao arrastar o controle ou tocar nos horários (07h30 / 12h30 / 17h30 / 21h00),
 *   o visitante assume 100% do controle e vê luz, sombra, arco solar, temperatura (K)
 *   e a própria casa mudarem ao vivo.
 */
export function EstudoSolar() {
  const sectionRef = useRef(null);
  const userControlledRef = useRef(false);
  const [hour, setHour] = useState(11.5);
  const [userControlled, setUserControlled] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    let topDoc = 0;
    let height = 1;
    let vh = document.documentElement.clientHeight || 800;

    function measure() {
      const rect = section.getBoundingClientRect();
      topDoc = rect.top + (window.scrollY || window.pageYOffset || 0);
      height = Math.max(1, rect.height);
      vh = document.documentElement.clientHeight || 800;
    }

    function onScroll(scrollY) {
      if (userControlledRef.current) return;
      const start = topDoc - vh * 0.72;
      const end = topDoc + height - vh * 0.25;
      const u = clamp01((scrollY - start) / Math.max(1, end - start));
      // Desliza de 08h00 (manhã) até 21h00 (noite profunda) preparando a entrada do Vídeo 2
      const nextHour = Number((8.0 + u * 13.0).toFixed(2));
      // Celular: passos de ~9 min no relógio (metade dos redesenhos, a olho não muda nada)
      const passo = window.innerWidth < 960 ? 0.15 : 0.08;
      setHour((prev) => (Math.abs(prev - nextHour) > passo || (u >= 1 && prev !== nextHour) || (u <= 0 && prev !== nextHour) ? nextHour : prev));
    }

    measure();
    onScroll(scrollSuaveY());

    const unsubscribe = assinarScrollSuave(onScroll);
    const ro = new ResizeObserver(() => {
      measure();
      onScroll(scrollSuaveY());
    });
    ro.observe(section);

    return () => {
      unsubscribe();
      ro.disconnect();
    };
  }, []);

  function takeControl(nextHour) {
    userControlledRef.current = true;
    setUserControlled(true);
    setHour(nextHour);
  }

  const solar = getSolarState(hour);

  // Filtro fotográfico sobre o render diurno: manhã fresca -> sol alto neutro -> pôr do sol alaranjado (17h30)
  const goldenOnly = solar.goldenMix * (1 - solar.duskMix * 0.72);
  const dayFilter = `brightness(${(1 - solar.duskMix * 0.24 - goldenOnly * 0.05).toFixed(3)}) saturate(${(
    1 -
    solar.morningMix * 0.08 +
    goldenOnly * 0.38
  ).toFixed(3)}) sepia(${(goldenOnly * 0.36).toFixed(3)}) hue-rotate(${(-goldenOnly * 9).toFixed(1)}deg)`;

  return (
    <section
      id={ESTUDO_SOLAR.id}
      ref={sectionRef}
      className={`solar-section${solar.isDark ? ' is-night' : ''}${solar.isDeepNight ? ' is-deep-night' : ''}`}
      style={{
        '--night': solar.nightMix.toFixed(3),
        '--golden': solar.goldenMix.toFixed(3),
        '--sun-pct': `${(solar.norm * 100).toFixed(2)}%`,
      }}
    >
      <div className="container">
        <div className="solar-head">
          <div className="solar-head__copy">
            <span className="eyebrow">{ESTUDO_SOLAR.eyebrow}</span>
            <h2 className="section-title">{ESTUDO_SOLAR.title}</h2>
            <p className="section-sub hide-mobile">{ESTUDO_SOLAR.subtitle}</p>
            <p className="section-sub only-mobile">{ESTUDO_SOLAR.bodyMobile}</p>
          </div>

          {/* Telemetria solar em tempo real (tabular-nums) */}
          <div className="solar-readout" aria-live="polite">
            <div className="solar-readout__time">
              {solar.isDark ? (
                <Moon size={18} strokeWidth={1.5} aria-hidden="true" />
              ) : solar.goldenMix > 0.32 ? (
                <Sunset size={18} strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Sun size={18} strokeWidth={1.5} aria-hidden="true" />
              )}
              <span>{formatHour(hour)}</span>
            </div>
            <div className="solar-readout__meta">
              <span>{solar.kelvin}</span>
              <span aria-hidden="true">·</span>
              <span>{solar.activePreset.incidence}</span>
            </div>
          </div>
        </div>

        <div className="solar-instrument glow-card">
          {/* Palco visual em 3 estágios físicos: Dia/Pôr do Sol -> Crepúsculo 18h40 -> Noite Profunda 21h */}
          <div className="solar-stage">
            <img
              src={ESTUDO_SOLAR.dayImage}
              alt={ESTUDO_SOLAR.dayAlt}
              width={960}
              height={540}
              className="solar-img solar-img--day"
              style={{ filter: dayFilter }}
              loading="lazy"
              decoding="async"
            />
            <img
              src={ESTUDO_SOLAR.nightImage}
              alt={ESTUDO_SOLAR.nightAlt}
              width={960}
              height={540}
              className="solar-img solar-img--night"
              style={{ opacity: solar.duskMix.toFixed(3) }}
              loading="lazy"
              decoding="async"
            />
            <img
              src={ESTUDO_SOLAR.deepNightImage}
              alt=""
              aria-hidden="true"
              width={960}
              height={540}
              className="solar-img solar-img--deep-night"
              style={{ opacity: solar.deepNightMix.toFixed(3) }}
              loading="lazy"
              decoding="async"
            />

            {/* Lavagem atmosférica quente de fim de tarde (alaranjado no céu e luz rasante às 17h30) */}
            <div
              className="solar-sunset-sky"
              aria-hidden="true"
              style={{
                opacity: (goldenOnly * 0.72).toFixed(3),
              }}
            />

            {/* Lavagem direcional de luz rasante (manhã fria -> pôr do sol alaranjado) */}
            <div
              className="solar-wash"
              aria-hidden="true"
              style={{
                opacity: (goldenOnly * 0.64 + solar.morningMix * 0.22).toFixed(3),
                background:
                  goldenOnly > solar.morningMix
                    ? `linear-gradient(${Math.round(118 + solar.shadowAngle * 0.45)}deg, rgba(236, 122, 40, 0.68) 0%, rgba(214, 134, 62, 0.26) 46%, rgba(164, 78, 34, 0.08) 78%, transparent 100%)`
                    : `linear-gradient(${Math.round(65 + solar.shadowAngle * 0.4)}deg, rgba(214, 228, 240, 0.45) 0%, transparent 65%)`,
              }}
            />

            {/* Diagrama Heliodon (arco da trajetória solar) */}
            <svg
              className="solar-arc"
              viewBox="0 0 320 76"
              fill="none"
              aria-hidden="true"
            >
              <line x1="16" y1="64" x2="304" y2="64" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1" />
              <path
                d="M 24 64 A 136 48 0 0 1 296 64"
                stroke="currentColor"
                strokeOpacity="0.38"
                strokeWidth="1"
                strokeDasharray="3 4"
              />
              <text x="16" y="74" fill="currentColor" fillOpacity="0.65" fontSize="8" fontFamily="inherit">
                LESTE · 07H
              </text>
              <text x="160" y="10" textAnchor="middle" fill="currentColor" fillOpacity="0.65" fontSize="8" fontFamily="inherit">
                ZÊNITE · 12H
              </text>
              <text x="304" y="74" textAnchor="end" fill="currentColor" fillOpacity="0.65" fontSize="8" fontFamily="inherit">
                OESTE · 18H
              </text>
              {solar.sunAboveHorizon ? (
                <g transform={`translate(${solar.sunX.toFixed(1)}, ${solar.sunY.toFixed(1)})`}>
                  <circle r="10" fill="#D99B52" fillOpacity="0.24" />
                  <circle r="4.5" fill="#F5E6C8" stroke="#8C4A32" strokeWidth="1.2" />
                </g>
              ) : (
                <g transform="translate(296, 64)">
                  <circle r="4" fill="#B88A58" fillOpacity="0.7" />
                </g>
              )}
            </svg>

            <span className="solar-stage__badge">
              {solar.activePreset.label} · {formatHour(hour)}
            </span>
          </div>

          {/* Painel de controle interativo: slider de precisão + presets táteis */}
          <div className="solar-controls">
            <div className="solar-slider-wrap">
              <div className="solar-slider-labels">
                <label htmlFor="solar-hour-range" className="solar-slider-title">
                  {userControlled ? 'Controle manual de insolação' : 'Arraste para simular a hora do dia'}
                </label>
                <span className="solar-slider-range">07h — 21h</span>
              </div>

              <input
                id="solar-hour-range"
                type="range"
                className="solar-range"
                min={MIN_HOUR}
                max={MAX_HOUR}
                step={0.1}
                value={hour}
                aria-valuetext={`${formatHour(hour)}, ${solar.activePreset.label}, ${solar.kelvin}`}
                onChange={(e) => takeControl(Number(e.target.value))}
              />
            </div>

            <div className="solar-presets" role="group" aria-label="Atalhos de horário">
              {ESTUDO_SOLAR.presets.map((preset) => {
                const isActive = solar.activePreset.hour === preset.hour;
                return (
                  <button
                    key={preset.short}
                    type="button"
                    className={`solar-preset${isActive ? ' is-active' : ''}`}
                    aria-pressed={isActive}
                    onClick={() => takeControl(preset.hour)}
                  >
                    <span className="solar-preset__hour">{preset.short}</span>
                    <span className="solar-preset__label">{preset.label}</span>
                  </button>
                );
              })}
            </div>

            <p className="solar-note">{solar.activePreset.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
