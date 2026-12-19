import React, { useEffect, useRef, useState } from 'react';
import { assinarScrollSuave, scrollSuaveY } from '../lib/scroll-suave.js';
import { criarSeguidor } from '../lib/mola.js';
import { MOBILE_BREAKPOINT } from '../data/site.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));

function pad3(n) {
  return String(n).padStart(3, '0');
}

function mixRgb(a, b, t) {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

/**
 * ScrollVideoSequence — Sequência frame a frame em <canvas> controlada pelo scroll.
 * - portalZoom: efeito cinematográfico "entrando dentro do site" no início do scroll
 *   (moldura arquitetônica abre com clip-path + título atravessa a câmera em escala suave).
 * - Reversível: descer monta; subir desmonta de volta ao quadro inicial.
 * - PC: acompanha o scroll suave do Lenis.
 * - Celular: usa scroll-suave.js + criarSeguidor (mola.js) com teto de velocidade para petelecos suaves.
 */
export function ScrollVideoSequence({
  id,
  desktopDir,
  mobileDir,
  desktopCount,
  mobileCount,
  ariaLabel,
  eager = false,
  portalZoom = false,
  coverHold = false,
  className = '',
  stages = [],
  themeShift = null,
  fitMode = 'bottom-contain',
  children,
}) {
  const sectionRef = useRef(null);
  const stickyRef = useRef(null);
  const frameWrapRef = useRef(null);
  const canvasRef = useRef(null);
  const captionRef = useRef(null);
  const hudRef = useRef(null);
  const barFillRef = useRef(null);
  const pctRef = useRef(null);
  const introRef = useRef(null);

  const [activeStage, setActiveStage] = useState(0);
  const [isDarkTheme, setIsDarkTheme] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    const canvas = canvasRef.current;
    if (!section || !sticky || !canvas) return undefined;

    const ctx = canvas.getContext('2d', { alpha: false });
    let isMobile = window.innerWidth < MOBILE_BREAKPOINT;
    let lastWidth = window.innerWidth;
    let destroyed = false;
    let startedLoading = false;

    const dir = isMobile ? mobileDir : desktopDir;
    const count = isMobile ? mobileCount : desktopCount;
    const frames = new Array(count).fill(null);
    const loaded = new Array(count).fill(false);

    let currentFrame = 0;
    let currentProgress = 0;
    let currentBuild = 0; // progresso da construção (no celular começa depois que o texto do hero some)
    let lastDrawn = -1;
    let lastFeather = -1;
    let sectionTop = 0;
    let pinSpan = 1;
    let holdSpan = 0;
    let currentDark = false;
    let lastStageIdx = 0;

    function measureLayout() {
      const rect = section.getBoundingClientRect();
      sectionTop = rect.top + (window.scrollY || window.pageYOffset || 0);
      const stickyH = Math.max(1, sticky.offsetHeight);
      // Quando coverHold=true, o último 100lvh mantém a casa pronta presa como background
      // enquanto a folha (.cover-sheet com margin-top: -100lvh) sobe por cima dela
      holdSpan = coverHold ? stickyH : 0;
      pinSpan = Math.max(1, section.offsetHeight - stickyH - holdSpan);
    }

    // Celular + hero: faixa livre entre o fim do texto e a barra de progresso (fração da altura),
    // para a casa ficar centrada no espaço que sobra e nunca encostar no texto.
    let freeTopFrac = -1;
    let freeBottomFrac = 1;
    function measureFreeBand() {
      freeTopFrac = -1;
      freeBottomFrac = 1;
      const el = introRef.current;
      if (!isMobile || fitMode !== 'bottom-contain' || !el) return;
      const box = sticky.getBoundingClientRect();
      if (box.height < 1) return;
      const prev = el.style.transform;
      el.style.transform = 'none'; // mede sem o deslocamento da animação de saída
      const copy = el.querySelector('.hero-copy') || el;
      const textBottom = copy.getBoundingClientRect().bottom;
      el.style.transform = prev;
      const hudTop = hudRef.current ? hudRef.current.getBoundingClientRect().top : box.bottom;
      freeTopFrac = (textBottom - box.top) / box.height;
      freeBottomFrac = (hudTop - box.top) / box.height;
    }

    function fitCanvas() {
      measureFreeBand();
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        lastDrawn = -1;
      }
      drawFrame(currentFrame, true);
    }

    function findBestLoadedFrame(target) {
      if (loaded[target]) return target;
      for (let offset = 1; offset < count; offset++) {
        if (target - offset >= 0 && loaded[target - offset]) return target - offset;
        if (target + offset < count && loaded[target + offset]) return target + offset;
      }
      return -1;
    }

    function drawTerrainHorizonFeather(dx, dy, dw, dh, cw, ch, feather, insetFracX) {
      if (feather <= 0.004) return;

      // Cor exata do fundo do Hero (--bg-hero #EAEAE7) para o céu e as bordas do terreno
      // desmancharem sem nenhum risco duro nem caixa visível sobre a página
      const bgR = 234;
      const bgG = 234;
      const bgB = 231;
      const rgba = (a) => `rgba(${bgR}, ${bgG}, ${bgB}, ${(a * feather).toFixed(4)})`;

      ctx.save();

      // 1. Três bordas convexas da silhueta do terreno (encosta esquerda, linha de fundo e encosta direita):
      //    cada gradiente perpendicular desmancha o corte duro em névoa suave para dentro,
      //    preservando o miolo do terreno, o caminho de terra e o muro de pedra 100% nítidos.
      const edges = [
        { ax: 0.0, ay: 0.644, bx: 0.318, by: 0.448, band: 0.145, shift: 0.012 },
        { ax: 0.318, ay: 0.448, bx: 0.672, by: 0.502, band: 0.165, shift: 0.014 },
        { ax: 0.672, ay: 0.502, bx: 1.0, by: 0.695, band: 0.145, shift: 0.012 },
      ];

      for (let i = 0; i < edges.length; i++) {
        const e = edges[i];
        const ax = dx + e.ax * dw;
        const ay = dy + e.ay * dh;
        const bx = dx + e.bx * dw;
        const by = dy + e.by * dh;
        const vx = bx - ax;
        const vy = by - ay;
        const len = Math.hypot(vx, vy) || 1;
        // Normal apontando para dentro do terreno (para baixo)
        const nx = -vy / len;
        const ny = vx / len;
        const mx = (ax + bx) * 0.5;
        const my = (ay + by) * 0.5;
        const startOffset = dh * e.shift;
        const depth = dh * e.band;

        const grad = ctx.createLinearGradient(
          mx + nx * startOffset,
          my + ny * startOffset,
          mx + nx * (startOffset + depth),
          my + ny * (startOffset + depth)
        );
        grad.addColorStop(0.0, rgba(1.0));
        grad.addColorStop(0.18, rgba(0.84));
        grad.addColorStop(0.42, rgba(0.46));
        grad.addColorStop(0.7, rgba(0.14));
        grad.addColorStop(0.88, rgba(0.03));
        grad.addColorStop(1.0, 'rgba(234, 234, 231, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, cw, ch);
      }

      // 2. Funde suavemente o céu superior no #EAEAE7 do Hero (elimina qualquer linha retangular da caixa do vídeo)
      const topGrad = ctx.createLinearGradient(0, dy, 0, dy + dh * 0.46);
      topGrad.addColorStop(0.0, rgba(1.0));
      topGrad.addColorStop(0.62, rgba(0.92));
      topGrad.addColorStop(1.0, 'rgba(234, 234, 231, 0)');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, cw, dy + dh * 0.46);

      // 3. Suaviza levemente as extremidades laterais (esquerda e direita) dentro do portal inicial
      const visLeft = cw * insetFracX;
      const visRight = cw * (1 - insetFracX);
      const sideSpan = Math.max(40, (visRight - visLeft) * (isMobile ? 0.14 : 0.11));

      const leftGrad = ctx.createLinearGradient(visLeft, 0, visLeft + sideSpan, 0);
      leftGrad.addColorStop(0.0, rgba(0.95));
      leftGrad.addColorStop(0.35, rgba(0.52));
      leftGrad.addColorStop(0.72, rgba(0.12));
      leftGrad.addColorStop(1.0, 'rgba(234, 234, 231, 0)');
      ctx.fillStyle = leftGrad;
      ctx.fillRect(0, 0, visLeft + sideSpan, ch);

      const rightGrad = ctx.createLinearGradient(visRight, 0, visRight - sideSpan, 0);
      rightGrad.addColorStop(0.0, rgba(0.95));
      rightGrad.addColorStop(0.35, rgba(0.52));
      rightGrad.addColorStop(0.72, rgba(0.12));
      rightGrad.addColorStop(1.0, 'rgba(234, 234, 231, 0)');
      ctx.fillStyle = rightGrad;
      ctx.fillRect(visRight - sideSpan, 0, cw - (visRight - sideSpan), ch);

      // 4. Funde a margem inferior clara logo abaixo dos degraus no #EAEAE7 (remove linha sutil no celular)
      const botSpan = dh * 0.065;
      const botGrad = ctx.createLinearGradient(0, dy + dh, 0, dy + dh - botSpan);
      botGrad.addColorStop(0.0, rgba(1.0));
      botGrad.addColorStop(0.42, rgba(0.45));
      botGrad.addColorStop(1.0, 'rgba(234, 234, 231, 0)');
      ctx.fillStyle = botGrad;
      ctx.fillRect(0, dy + dh - botSpan, cw, ch - (dy + dh - botSpan));

      ctx.restore();
    }

    // index pode ser fracionário (ex.: 12,4): desenha o quadro 12 e mistura 40% do 13 por cima,
    // assim a casa avança em passos bem menores que um quadro inteiro (sem o "tec, tec" no dedo).
    function drawFrame(index, force = false, progressU = currentProgress) {
      const base = Math.min(count - 1, Math.max(0, Math.floor(index)));
      const best = findBestLoadedFrame(base);
      if (best < 0) return;
      let mix = Math.round((index - base) * 24) / 24;
      const next = best === base && mix > 0 && base + 1 < count && loaded[base + 1] ? base + 1 : -1;
      if (next < 0) mix = 0;
      const drawKey = best + mix;

      let feather = 0;
      let insetFracX = 0;
      if (portalZoom) {
        // Totalmente suave enquanto o terreno está vazio; abre rapidamente assim que a estrutura sobe
        const ft = clamp01((currentBuild - 0.015) / 0.08);
        const smooth = ft * ft * (3 - 2 * ft);
        feather = 1 - smooth;
        const portalT = clamp01(progressU / 0.16);
        const eased = 1 - Math.pow(1 - portalT, 3);
        insetFracX = ((1 - eased) * (isMobile ? 3.5 : 4.5)) / 100;
      }

      if (!force && drawKey === lastDrawn && Math.abs(feather - lastFeather) < 0.004) return;

      const img = frames[best];
      if (!img || !img.naturalWidth) return;
      lastDrawn = drawKey;
      lastFeather = feather;

      const cw = canvas.width;
      const ch = canvas.height;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;

      if (themeShift) {
        const u = index / Math.max(1, count - 1);
        const t = clamp01((u - themeShift.start) / Math.max(0.001, themeShift.end - themeShift.start));
        ctx.fillStyle = mixRgb(themeShift.lightBg, themeShift.darkBg, t);
      } else {
        ctx.fillStyle = '#EAEAE7';
      }
      ctx.fillRect(0, 0, cw, ch);

      const scale =
        fitMode === 'cover'
          ? Math.max(cw / iw, ch / ih)
          : Math.min(cw / iw, ch / ih);

      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) * 0.5;
      let dy = (ch - dh) * 0.5;
      if (fitMode === 'bottom-contain') {
        if (isMobile && freeTopFrac >= 0) {
          // A parte de cima do quadro é céu claro que some no fundo: o que aparece começa em ~22% da altura.
          const top = freeTopFrac * ch + ch * 0.02;
          const bottom = freeBottomFrac * ch - ch * 0.015;
          dy = (top + bottom) * 0.5 - dh * 0.61;
          dy = Math.min(dy, bottom - dh * 0.97);
          dy = Math.max(dy, top - dh * 0.22);
        } else {
          dy = isMobile ? ch * 0.87 - dh : ch - dh;
        }
      } else if (fitMode === 'center-low') {
        dy = isMobile ? ch * 0.60 - dh * 0.5 : ch * 0.54 - dh * 0.5;
      }
      // Suavização de alta qualidade (redimensionar o canvas reinicia o estado, por isso fica aqui).
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = isMobile ? 'low' : 'high'; // no celular o quadro já vem do tamanho da tela
      ctx.drawImage(img, dx, dy, dw, dh);
      if (next >= 0 && frames[next]) {
        ctx.globalAlpha = mix;
        ctx.drawImage(frames[next], dx, dy, dw, dh);
        ctx.globalAlpha = 1;
      }

      if (portalZoom && feather > 0.004) {
        drawTerrainHorizonFeather(dx, dy, dw, dh, cw, ch, feather, insetFracX);
      }
    }

    function loadSingleFrame(idx) {
      if (destroyed || frames[idx]) return;
      const img = new Image();
      img.decoding = 'async';
      const pronto = () => {
        if (destroyed) return;
        loaded[idx] = true;
        const atual = Math.floor(currentFrame);
        if (idx === 0 || idx === atual || idx === atual + 1 || lastDrawn === -1) {
          drawFrame(currentFrame, true);
        }
      };
      // decode() descomprime fora da linha principal: o drawImage do scroll não trava decodificando
      img.onload = () => {
        if (destroyed) return;
        if (img.decode) img.decode().then(pronto, pronto);
        else pronto();
      };
      img.src = `${dir}/${pad3(idx + 1)}.webp`;
      frames[idx] = img;
    }

    function startFrameLoading() {
      if (startedLoading || destroyed) return;
      startedLoading = true;

      loadSingleFrame(0);
      const queue = [];
      for (let i = 4; i < count; i += 4) queue.push(i);
      queue.push(count - 1);
      for (let i = 1; i < count; i++) {
        if (i % 4 !== 0 && i !== count - 1) queue.push(i);
      }

      let cursor = 0;
      const batchSize = isMobile ? 4 : 6;
      function pump() {
        if (destroyed || cursor >= queue.length) return;
        const end = Math.min(cursor + batchSize, queue.length);
        for (let i = cursor; i < end; i++) loadSingleFrame(queue[i]);
        cursor = end;
        if (cursor < queue.length) {
          window.setTimeout(pump, isMobile ? 42 : 20);
        }
      }
      window.setTimeout(pump, eager ? 32 : 16);
    }

    function applyProgress(scrollY) {
      const u = clamp01((scrollY - sectionTop) / pinSpan);
      // Celular (hero): o texto some primeiro (até 9%) e a construção só começa em 10% do scroll
      const atraso = portalZoom && isMobile ? 0.1 : 0;
      const build = clamp01((u - atraso) / (1 - atraso));
      const targetFrame = Math.min(count - 1, build * (count - 1));
      currentFrame = targetFrame;
      currentProgress = u;
      currentBuild = build;
      drawFrame(targetFrame, false, u);

      if (barFillRef.current) {
        barFillRef.current.style.transform = `scaleX(${u.toFixed(4)})`;
      }
      if (pctRef.current) {
        pctRef.current.textContent = `${String(Math.round(u * 100)).padStart(2, '0')}%`;
      }

      // Efeito "entrando dentro do site": portal arquitetônico abre até tela cheia enquanto o título atravessa a câmera
      if (portalZoom && frameWrapRef.current) {
        const portalT = clamp01(u / 0.16);
        const eased = 1 - Math.pow(1 - portalT, 3);
        const insetX = (1 - eased) * (isMobile ? 3.5 : 4.5);
        const insetBottom = (1 - eased) * (isMobile ? 2.5 : 3.2);
        const radius = (1 - eased) * (isMobile ? 20 : 28);
        const zoomScale = 1 + eased * 0.035;
        frameWrapRef.current.style.clipPath = `inset(0% ${insetX.toFixed(2)}% ${insetBottom.toFixed(2)}% ${insetX.toFixed(2)}% round ${radius.toFixed(1)}px)`;
        frameWrapRef.current.style.transform = `scale(${zoomScale.toFixed(4)})`;
      }

      if (introRef.current) {
        const fadeOut = clamp01(1 - u / (atraso > 0 ? atraso * 0.9 : 0.2));
        const diveScale = portalZoom ? 1 + (1 - fadeOut) * 0.12 : 1;
        introRef.current.style.opacity = fadeOut.toFixed(3);
        introRef.current.style.transform = `translate3d(0, ${(-u * 44).toFixed(1)}px, 0) scale(${diveScale.toFixed(4)})`;
        introRef.current.style.pointerEvents = fadeOut < 0.14 ? 'none' : 'auto';
      }

      if (themeShift) {
        const t = clamp01((u - themeShift.start) / Math.max(0.001, themeShift.end - themeShift.start));
        const bgColor = mixRgb(themeShift.lightBg, themeShift.darkBg, t);
        section.style.backgroundColor = bgColor;
        sticky.style.backgroundColor = bgColor;
        const nextDark = t >= 0.45;
        if (nextDark !== currentDark) {
          currentDark = nextDark;
          setIsDarkTheme(nextDark);
        }
      }

      if (stages.length) {
        let idx = 0;
        for (let i = 0; i < stages.length; i++) {
          if (build >= stages[i].at) idx = i;
        }
        if (idx !== lastStageIdx) {
          lastStageIdx = idx;
          setActiveStage(idx);
        }
      }

      // Fase cortina (coverHold): casa fica congelada em 100% servindo de fundo enquanto a folha sobe por cima
      if (coverHold && holdSpan > 0) {
        const coverU = clamp01((scrollY - (sectionTop + pinSpan)) / holdSpan);
        const uiFade = clamp01(1 - coverU / 0.24);
        if (captionRef.current) {
          captionRef.current.style.opacity = uiFade.toFixed(3);
          captionRef.current.style.transform = `translate3d(0, ${(-coverU * 26).toFixed(1)}px, 0)`;
        }
        if (hudRef.current) {
          hudRef.current.style.opacity = uiFade.toFixed(3);
        }
        if (frameWrapRef.current) {
          const depthScale = 1 - coverU * 0.045;
          const depthOpacity = 1 - coverU * 0.42;
          frameWrapRef.current.style.transform = `scale(${depthScale.toFixed(4)})`;
          frameWrapRef.current.style.opacity = depthOpacity.toFixed(3);
        }
      }
    }

    const seguidor = criarSeguidor({
      span: () => pinSpan,
      tempoMinimo: 1.4,
      omega: 6.5,
      aoMudar: (y) => applyProgress(y),
    });

    function sync(y, immediate = false) {
      const minY = sectionTop;
      const maxY = sectionTop + pinSpan + holdSpan;
      const clampedY = Math.max(minY, Math.min(maxY, y));
      if (immediate) {
        seguidor.pular(clampedY);
        return;
      }
      if (isMobile) {
        if (y < minY - 120 || y > maxY + 120) {
          seguidor.pular(clampedY);
        } else if (coverHold && y >= sectionTop + pinSpan) {
          // Na fase cortina (folha subindo por cima), acompanha em tempo real sem atraso
          seguidor.pular(clampedY);
        } else {
          seguidor.chutar(clampedY);
        }
      } else {
        applyProgress(clampedY);
      }
    }

    let io = null;
    if (eager) {
      startFrameLoading();
    } else {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            startFrameLoading();
            io.disconnect();
          }
        },
        { rootMargin: '900px 0px' }
      );
      io.observe(section);
    }

    measureLayout();
    fitCanvas();
    sync(scrollSuaveY(), true);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { if (!destroyed) fitCanvas(); });
    }

    // O seguidor já suaviza: lê o scroll REAL (somar as duas suavizações dobrava o atraso no celular)
    const unsubscribe = assinarScrollSuave(() => sync(window.scrollY || window.pageYOffset || 0, false));

    const ro = new ResizeObserver(() => {
      const nextWidth = window.innerWidth;
      if (isMobile && nextWidth === lastWidth) {
        fitCanvas();
        return;
      }
      lastWidth = nextWidth;
      isMobile = nextWidth < MOBILE_BREAKPOINT;
      measureLayout();
      fitCanvas();
      sync(scrollSuaveY(), true);
    });
    ro.observe(section);
    ro.observe(canvas);

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (destroyed) return;
        measureLayout();
        sync(scrollSuaveY(), true);
      });
    }

    return () => {
      destroyed = true;
      unsubscribe();
      ro.disconnect();
      io?.disconnect();
    };
  }, [desktopDir, mobileDir, desktopCount, mobileCount, eager, portalZoom, coverHold, fitMode, stages, themeShift]);

  const currentStage = stages[activeStage] || null;

  return (
    <section
      id={id}
      ref={sectionRef}
      className={`seq-section ${className}${isDarkTheme ? ' is-dark-stage' : ''}`}
    >
      <div ref={stickyRef} className="seq-sticky">
        <div ref={frameWrapRef} className="seq-frame-wrap">
          <canvas
            ref={canvasRef}
            className="seq-canvas"
            role="img"
            aria-label={ariaLabel}
          />
        </div>

        {typeof children === 'function'
          ? children({ introRef, isDarkTheme, currentStage })
          : children}

        {currentStage && currentStage.showCaption && (
          <div ref={captionRef} className="seq-caption container" aria-live="polite">
            <span className="seq-caption__tag">
              {currentStage.code} · {currentStage.label}
            </span>
            <p className="seq-caption__phrase">{currentStage.phrase}</p>
          </div>
        )}

        {stages.length > 0 && (
          <div ref={hudRef} className="seq-hud container" aria-hidden="true">
            <div className="seq-hud__stage">
              <span className="seq-hud__code">{currentStage?.code}</span>
              <span className="seq-hud__label">{currentStage?.label}</span>
            </div>
            <div className="seq-hud__track">
              <div ref={barFillRef} className="seq-hud__fill" />
            </div>
            <span ref={pctRef} className="seq-hud__pct">
              00%
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
