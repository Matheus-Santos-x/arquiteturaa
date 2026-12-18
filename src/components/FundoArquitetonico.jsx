import React, { useEffect, useRef } from 'react';
import { MOBILE_BREAKPOINT } from '../data/site.js';

/**
 * FundoArquitetonico — Fundo vivo editorial com duas camadas harmonizadas:
 * 1) Corda escultural cinza pedra claro com brilho interno suave deslizando sob blur forte
 *    (renderizada em escala reduzida para blur aveludado de alta performance no PC e no celular).
 * 2) Detalhes arquitetônicos ultra-sutis (marcas de cota + raras partículas de luz).
 *
 * Segue estritamente a Regra 11 (FluxOn): fluxo sempre num único sentido; rolar apenas acelera.
 */
export function FundoArquitetonico() {
  const ribbonRef = useRef(null);
  const gridRef = useRef(null);
  const grainRef = useRef(null);

  useEffect(() => {
    const ribbonCanvas = ribbonRef.current;
    const backdrop = ribbonCanvas ? ribbonCanvas.parentElement : null;
    const gridCanvas = gridRef.current;
    const grainEl = grainRef.current;
    if (!ribbonCanvas || !gridCanvas || !backdrop) return undefined;

    const rCtx = ribbonCanvas.getContext('2d');
    const gCtx = gridCanvas.getContext('2d');
    if (!rCtx || !gCtx) return undefined;

    // Gera UMA única textura mineral/linho (160x160) em memória — zero custo de CPU por quadro
    if (grainEl) {
      const tile = document.createElement('canvas');
      tile.width = 160;
      tile.height = 160;
      const tCtx = tile.getContext('2d');
      if (tCtx) {
        const imgData = tCtx.createImageData(160, 160);
        const data = imgData.data;
        let seed = 1337;
        for (let i = 0; i < data.length; i += 4) {
          seed = (seed * 16807) % 2147483647;
          const v = (seed & 255);
          // Textura quente sutil (pedra travertino / papel linho)
          data[i] = 95 + (v >> 2);
          data[i + 1] = 88 + (v >> 2);
          data[i + 2] = 78 + (v >> 2);
          data[i + 3] = v > 140 ? 48 : 16;
        }
        tCtx.putImageData(imgData, 0, 0);
        grainEl.style.backgroundImage = `url(${tile.toDataURL('image/png')})`;
      }
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let rW = 0;
    let rH = 0;
    let gDpr = 1;
    let raf = 0;
    let lastTime = performance.now();
    let lastScrollY = window.scrollY || 0;

    // Fluxo contínuo num único sentido (FluxOn: rolar só acelera, nunca inverte)
    let flow = 0;
    let boostTarget = 1;
    let boostCurrent = 1;

    // Desfoque dentro do próprio canvas pequeno (bem mais barato que o blur do CSS na tela inteira).
    // Safari antigo não tem ctx.filter: lá continua o blur do CSS.
    const blurInterno = 'filter' in CanvasRenderingContext2D.prototype;
    let blurPx = 0;
    let mobileAgora = window.innerWidth < MOBILE_BREAKPOINT;
    let ultimoDesenho = 0;
    // Trechos em que um vídeo opaco cobre a tela inteira: o fundo nem aparece, então não desenha
    let coberturas = [];
    let escondido = false;
    function medirCoberturas() {
      const sy0 = window.scrollY || 0;
      coberturas = [...document.querySelectorAll('.seq-section')].map((el) => {
        const r = el.getBoundingClientRect();
        return [r.top + sy0, r.height];
      });
    }

    function resize() {
      const isMobile = window.innerWidth < MOBILE_BREAKPOINT;
      width = gridCanvas.clientWidth || window.innerWidth;
      height = gridCanvas.clientHeight || document.documentElement.clientHeight;

      // Camada da corda em resolução reduzida (0.36x): blur cremoso + zero custo de GPU
      const rScale = isMobile ? 0.34 : 0.42;
      rW = Math.max(160, Math.round(width * rScale));
      rH = Math.max(160, Math.round(height * rScale));
      ribbonCanvas.width = rW;
      ribbonCanvas.height = rH;
      mobileAgora = isMobile;
      blurPx = (isMobile ? 18 : 26) * rScale;
      ribbonCanvas.classList.toggle('is-blur-interno', blurInterno);
      medirCoberturas();

      // Camada de marcas arquitetônicas nítidas
      gDpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);
      gridCanvas.width = Math.max(1, Math.round(width * gDpr));
      gridCanvas.height = Math.max(1, Math.round(height * gDpr));
      gCtx.setTransform(gDpr, 0, 0, gDpr, 0, 0);
    }

    function traceCordPath(ctx, cw, ch, baseYFrac, ampFrac, freq, phase, twistOffset) {
      const steps = 42;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = -cw * 0.08 + t * cw * 1.16;
        // Onda viajante estritamente para a direita (t * freq - phase): sentido único contínuo
        const y =
          ch * baseYFrac +
          Math.sin(t * freq - phase + twistOffset) * (ch * ampFrac) +
          Math.sin(t * freq * 1.75 - phase * 1.25 + twistOffset * 1.6) * (ch * ampFrac * 0.34) +
          (t - 0.5) * (ch * 0.14);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }

    function draw(now) {
      raf = requestAnimationFrame(draw);
      if (document.hidden) {
        lastTime = now;
        return;
      }

      const syAgora = window.scrollY || 0;
      const vh = window.innerHeight;
      let coberto = false;
      for (let i = 0; i < coberturas.length; i++) {
        const [top, h] = coberturas[i];
        if (syAgora >= top + 1 && syAgora + vh <= top + h - 1) { coberto = true; break; }
      }
      if (coberto !== escondido) {
        escondido = coberto;
        backdrop.style.visibility = coberto ? 'hidden' : '';
      }
      if (coberto) {
        lastTime = now;
        lastScrollY = syAgora;
        return;
      }
      // Celular: 30 quadros por segundo bastam para um fundo lento e desfocado
      if (mobileAgora && now - ultimoDesenho < 31) return;
      ultimoDesenho = now;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const sy = window.scrollY || 0;
      const scrollSpeed = Math.abs(sy - lastScrollY) / dt;
      lastScrollY = sy;

      if (scrollSpeed > 25) {
        boostTarget = Math.min(4.6, 1 + scrollSpeed / 520);
      }
      boostTarget += (1 - boostTarget) * (1 - Math.exp(-3.0 * dt));
      boostCurrent += (boostTarget - boostCurrent) * (1 - Math.exp(-6.2 * dt));

      const baseRate = prefersReduced ? 0.18 : 1;
      const step = (baseRate + (boostCurrent - 1) * 0.8) * dt;
      flow += step;

      // Textura mineral animada deslizando suavemente no mesmo sentido da corda (GPU transform)
      if (grainEl && !prefersReduced) {
        const gx = ((flow * 14) % 160).toFixed(1);
        const gy = (-(flow * 9) % 160).toFixed(1);
        grainEl.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      }

      // =========================================================================
      // 1) CORDA CINZA CLARO COM BRILHO INTERNO SUAVE (desenhada no canvas blur)
      // =========================================================================
      rCtx.filter = 'none';
      rCtx.clearRect(0, 0, rW, rH);
      if (blurInterno) rCtx.filter = `blur(${blurPx.toFixed(1)}px)`;
      rCtx.lineCap = 'round';
      rCtx.lineJoin = 'round';

      const phaseMain = flow * 0.48;
      const phaseBack = flow * 0.31;
      // Posição do ponto de brilho viajando continuamente ao longo da corda (0 -> 1)
      const glintPos = (flow * 0.13) % 1;
      const gx0 = (glintPos - 0.32) * rW;
      const gx1 = (glintPos + 0.32) * rW;

      // Corda secundária distante (mais suave e funda — dá profundidade espacial)
      traceCordPath(rCtx, rW, rH, 0.66, 0.14, Math.PI * 2.1, phaseBack, 2.2);
      const backGrad = rCtx.createLinearGradient(0, 0, rW, rH);
      backGrad.addColorStop(0, 'rgba(182, 175, 166, 0.18)');
      backGrad.addColorStop(0.5, 'rgba(164, 156, 147, 0.34)');
      backGrad.addColorStop(1, 'rgba(182, 175, 166, 0.16)');
      rCtx.strokeStyle = backGrad;
      rCtx.lineWidth = Math.max(18, rH * 0.095);
      rCtx.stroke();

      // Corda principal — halo externo cinza-pedra suave
      traceCordPath(rCtx, rW, rH, 0.38, 0.16, Math.PI * 2.3, phaseMain, 0.3);
      const outerGrad = rCtx.createLinearGradient(0, 0, rW, 0);
      outerGrad.addColorStop(0, 'rgba(176, 170, 162, 0.22)');
      outerGrad.addColorStop(0.45, 'rgba(148, 141, 133, 0.44)');
      outerGrad.addColorStop(1, 'rgba(176, 170, 162, 0.2)');
      rCtx.strokeStyle = outerGrad;
      rCtx.lineWidth = Math.max(26, rH * 0.135);
      rCtx.stroke();

      // Corpo cinza claro acetinado da corda principal
      traceCordPath(rCtx, rW, rH, 0.38, 0.16, Math.PI * 2.3, phaseMain, 0.3);
      rCtx.strokeStyle = 'rgba(196, 190, 182, 0.56)';
      rCtx.lineWidth = Math.max(14, rH * 0.068);
      rCtx.stroke();

      // Filamento de brilho viajando dentro da corda (leve brilho luminoso correndo num sentido só)
      traceCordPath(rCtx, rW, rH, 0.38, 0.16, Math.PI * 2.3, phaseMain, 0.3);
      const sheenGrad = rCtx.createLinearGradient(gx0, 0, gx1, 0);
      sheenGrad.addColorStop(0, 'rgba(255, 252, 246, 0.18)');
      sheenGrad.addColorStop(0.5, 'rgba(255, 253, 249, 0.92)');
      sheenGrad.addColorStop(1, 'rgba(255, 252, 246, 0.18)');
      rCtx.strokeStyle = sheenGrad;
      rCtx.lineWidth = Math.max(6, rH * 0.032);
      rCtx.stroke();

      // Segundo brilho discreto na corda inferior
      const glintBack = ((flow * 0.1 + 0.52) % 1);
      traceCordPath(rCtx, rW, rH, 0.66, 0.14, Math.PI * 2.1, phaseBack, 2.2);
      const sheenBack = rCtx.createLinearGradient(
        (glintBack - 0.28) * rW,
        0,
        (glintBack + 0.28) * rW,
        0
      );
      sheenBack.addColorStop(0, 'rgba(255, 251, 244, 0.08)');
      sheenBack.addColorStop(0.5, 'rgba(255, 252, 247, 0.72)');
      sheenBack.addColorStop(1, 'rgba(255, 251, 244, 0.08)');
      rCtx.strokeStyle = sheenBack;
      rCtx.lineWidth = Math.max(5, rH * 0.024);
      rCtx.stroke();

      // =========================================================================
      // 2) GRADE ARQUITETÔNICA ULTRA-DISCRETA + MARCAS (+) fluindo num sentido só
      // =========================================================================
      gCtx.clearRect(0, 0, width, height);
      const cols = width < MOBILE_BREAKPOINT ? 4 : 7;
      const colStep = width / cols;
      const rowStep = width < MOBILE_BREAKPOINT ? 160 : 185;
      const driftY = (flow * 16) % rowStep;

      gCtx.lineWidth = 1;
      gCtx.strokeStyle = 'rgba(27, 24, 20, 0.038)';
      gCtx.beginPath();
      for (let c = 1; c < cols; c++) {
        const x = Math.round(c * colStep) + 0.5;
        gCtx.moveTo(x, 0);
        gCtx.lineTo(x, height);
      }
      gCtx.stroke();

      gCtx.strokeStyle = 'rgba(140, 74, 50, 0.14)';
      gCtx.beginPath();
      for (let c = 1; c < cols; c++) {
        const x = Math.round(c * colStep) + 0.5;
        for (let y = -rowStep; y < height + rowStep; y += rowStep) {
          const py = y - driftY;
          if (py < -8 || py > height + 8) continue;
          gCtx.moveTo(x - 3.5, py);
          gCtx.lineTo(x + 3.5, py);
          gCtx.moveTo(x, py - 3.5);
          gCtx.lineTo(x, py + 3.5);
        }
      }
      gCtx.stroke();
    }

    resize();
    raf = requestAnimationFrame(draw);

    let lastW = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth !== lastW || window.innerWidth >= MOBILE_BREAKPOINT) {
        lastW = window.innerWidth;
        resize();
      }
    };
    window.addEventListener('resize', onResize, { passive: true });
    // A altura das seções muda quando fontes e imagens carregam: mede de novo
    const roCorpo = new ResizeObserver(() => medirCoberturas());
    roCorpo.observe(document.body);

    return () => {
      cancelAnimationFrame(raf);
      roCorpo.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div className="ambient-backdrop" aria-hidden="true">
      <canvas ref={ribbonRef} className="ambient-ribbon" />
      <div ref={grainRef} className="ambient-grain" />
      <canvas ref={gridRef} className="ambient-grid" />
    </div>
  );
}
