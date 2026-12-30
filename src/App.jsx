import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowDown, ArrowUpRight, Menu, MessageCircle, X } from 'lucide-react';
import {
  BRAND,
  FOOTER,
  HERO,
  MOBILE_BREAKPOINT,
  NAV_LINKS,
  VIDEO_1,
  VIDEO_2,
  buildWhatsAppUrl,
} from './data/site.js';
import { configurarScrollSuave, pularScrollSuave } from './lib/scroll-suave.js';
import { ScrollVideoSequence } from './components/ScrollVideoSequence.jsx';
import { ManifestoReveal } from './components/ManifestoReveal.jsx';
import { EstudoSolar } from './components/EstudoSolar.jsx';
import { FundoArquitetonico } from './components/FundoArquitetonico.jsx';
import { ComparadorObra } from './components/ComparadorObra.jsx';
import { GaleriaProjetos } from './components/GaleriaProjetos.jsx';
import { ProcessoEtapas } from './components/ProcessoEtapas.jsx';
import { FaqAcordeao } from './components/FaqAcordeao.jsx';
import { BriefingForm } from './components/BriefingForm.jsx';

import { useHeaderQueSome } from './lib/headerQueSome.js';
gsap.registerPlugin(ScrollTrigger);

export function App() {
  const rootRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const headerRef = useRef(null);
  const lenisRef = useRef(null);
  useHeaderQueSome(headerRef, menuOpen);
  const [hideFloatingCta, setHideFloatingCta] = useState(true);
  const [inPinnedStage, setInPinnedStage] = useState(true);

  useEffect(() => {
    configurarScrollSuave({ limiteCelular: MOBILE_BREAKPOINT });
    pularScrollSuave();

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia('(hover: none)').matches;

    // Lenis sempre com syncTouch: false (Regra 03 — toque nativo no celular, suave no PC)
    const lenis = new Lenis({
      duration: 1.35,
      smoothWheel: true,
      syncTouch: false,
    });
    lenisRef.current = lenis;

    const onLenisScroll = () => {
      ScrollTrigger.update();
      setHeaderScrolled((window.scrollY || 0) > 28);
    };
    lenis.on('scroll', onLenisScroll);

    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);

    // Regra 02 #9: durante a entrada do hero usa lagSmoothing(250, 33), depois volta a 0
    gsap.ticker.lagSmoothing(250, 33);
    const safetyTimer = window.setTimeout(() => gsap.ticker.lagSmoothing(0), 2400);

    // Revelação da abertura depois de 2 rAFs (corta apenas a entrada automática se prefersReduced)
    let raf1 = 0;
    let raf2 = 0;
    const ctx = gsap.context(() => {
      if (!prefersReduced) {
        raf1 = requestAnimationFrame(() => {
          raf2 = requestAnimationFrame(() => {
            gsap.from('.hero-anim', {
              y: 26,
              opacity: 0,
              duration: 0.85,
              stagger: 0.09,
              ease: 'expo.out',
              clearProps: 'transform,opacity',
              onComplete: () => gsap.ticker.lagSmoothing(0),
            });
          });
        });
      } else {
        gsap.ticker.lagSmoothing(0);
      }

      // Entradas de seções editoriais (blur apenas no PC >= 960px; celular só opacidade + subida)
      const mm = gsap.matchMedia();
      mm.add(`(min-width: ${MOBILE_BREAKPOINT}px)`, () => {
        gsap.utils.toArray('.pillar-card, .process-step').forEach((el, i) => {
          gsap.from(el, {
            y: 34,
            opacity: 0,
            filter: 'blur(8px)',
            duration: 0.8,
            delay: (i % 3) * 0.06,
            ease: 'power3.out',
            clearProps: 'filter,transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          });
        });
      });

      mm.add(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`, () => {
        gsap.utils.toArray('.pillar-card, .process-step').forEach((el) => {
          gsap.from(el, {
            y: 22,
            opacity: 0,
            duration: 0.65,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          });
        });
      });

      // E1 no celular (hover: none): brilho na borda dos cards percorre pelo scroll
      if (isTouch) {
        gsap.utils.toArray('.glow-card').forEach((card) => {
          gsap.fromTo(
            card,
            { '--mx': '12%', '--my': '0%', '--o': 0.85 },
            {
              '--mx': '88%',
              '--my': '100%',
              '--o': 0.85,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                end: 'bottom 20%',
                scrub: true,
              },
            }
          );
        });
      }
    }, rootRef);

    // E1 no PC: um listener único para brilho bronze na borda dos cards
    let activeGlow = null;
    const onPointerMove = (e) => {
      if (isTouch) return;
      const card = e.target.closest?.('.glow-card');
      if (activeGlow && activeGlow !== card) {
        activeGlow.style.setProperty('--o', '0');
      }
      activeGlow = card || null;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(1)}px`);
      card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(1)}px`);
      card.style.setProperty('--o', '1');
    };
    const onPointerLeave = () => {
      if (activeGlow) activeGlow.style.setProperty('--o', '0');
      activeGlow = null;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    // Esconde o botão flutuante nas seções interativas/presas e no briefing (o WhatsApp segue no topo)
    const hideTargets = [
      document.getElementById(VIDEO_1.id),
      document.getElementById('luz'),
      document.getElementById(VIDEO_2.id),
      document.getElementById('comparar'),
      document.getElementById('duvidas'),
      document.getElementById('briefing'),
    ].filter(Boolean);

    const visibleFlags = new Map();
    const pinnedFlags = new Map();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibleFlags.set(entry.target.id, entry.isIntersecting);
          if (entry.target.id === VIDEO_1.id || entry.target.id === VIDEO_2.id) {
            pinnedFlags.set(entry.target.id, entry.isIntersecting);
          }
        });
        const anyHidden = [...visibleFlags.values()].some(Boolean);
        const anyPinned = [...pinnedFlags.values()].some(Boolean);
        setHideFloatingCta(anyHidden);
        setInPinnedStage(anyPinned);
      },
      { rootMargin: '-18% 0px -18% 0px', threshold: 0.01 }
    );
    hideTargets.forEach((el) => io.observe(el));

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    // Refresh após fontes carregarem e só em mudança de largura (não pula na barra do celular)
    let lastW = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth !== lastW) {
        lastW = window.innerWidth;
        pularScrollSuave();
        ScrollTrigger.refresh();
      }
    };
    window.addEventListener('resize', onResize, { passive: true });
    document.fonts?.ready?.then(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      clearTimeout(safetyTimer);
      ctx.revert();
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  function handleNavClick(event, href) {
    event.preventDefault();
    setMenuOpen(false);
    const target = document.querySelector(href);
    if (!target) return;
    const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // pelo Lenis: a rolagem do navegador brigava com ele e o clique dava tranco
    if (lenisRef.current) {
      const lenis = lenisRef.current;
      lenis.scrollTo(target, {
        duration: 1.3,
        immediate: reduzido,
        force: true,
        easing: (t) => 1 - Math.pow(1 - t, 4),
        // as seções presas acima mudam de altura no caminho: se parou fora do lugar, ajusta
        onComplete: () => {
          const margem = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
          const sobra = target.getBoundingClientRect().top - margem;
          if (Math.abs(sobra) > 24) lenis.scrollTo(target, { duration: 0.6, force: true, immediate: reduzido });
        },
      });
    } else {
      target.scrollIntoView({ behavior: reduzido ? 'auto' : 'smooth', block: 'start' });
    }
  }

  return (
    <div ref={rootRef} className="site-shell">
      {/* Fundo arquitetônico vivo (linhas topográficas, cotas + partículas fluindo num sentido só) */}
      <FundoArquitetonico />

      <a href="#conteudo-principal" className="skip-link">
        Ir para o conteúdo principal
      </a>

      {/* Header quieto (Aesop / MengTo / AI Design) */}
      <header ref={headerRef} className={`site-header${headerScrolled ? ' is-scrolled' : ''}`}>
        <div className="container header-inner">
          <a href={`#${VIDEO_1.id}`} className="brand-mark" onClick={(e) => handleNavClick(e, `#${VIDEO_1.id}`)}>
            <span className="brand-mark__name">{BRAND.name}</span>
            <span className="brand-mark__sub">{BRAND.tagline}</span>
          </a>

          <nav className="desktop-nav" aria-label="Navegação principal">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="nav-link"
                onClick={(e) => handleNavClick(e, link.href)}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-header"
              aria-label="Chamar no WhatsApp"
            >
              <MessageCircle size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              className="menu-toggle"
              aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-drawer"
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? (
                <X size={20} strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Menu size={20} strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Menu mobile em tela cheia (AI Design B7) */}
      <div
        id="mobile-drawer"
        className={`mobile-drawer${menuOpen ? ' is-open' : ''}`}
        aria-hidden={!menuOpen}
      >
        <nav className="mobile-drawer__nav" aria-label="Menu móvel">
          {NAV_LINKS.map((link, idx) => (
            <a
              key={link.href}
              href={link.href}
              className="mobile-drawer__link"
              style={{ '--i': idx }}
              tabIndex={menuOpen ? 0 : -1}
              onClick={(e) => handleNavClick(e, link.href)}
            >
              <span className="mobile-drawer__num">{String(idx + 1).padStart(2, '0')}</span>
              <span>{link.label}</span>
            </a>
          ))}

          <div className="mobile-drawer__cta">
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-full"
              tabIndex={menuOpen ? 0 : -1}
            >
              <span>{HERO.ctaLabel}</span>
              <ArrowUpRight size={18} strokeWidth={1.5} aria-hidden="true" />
            </a>
          </div>
        </nav>
      </div>

      <main id="conteudo-principal">
        {/* ATO I — Abertura com efeito portal + Vídeo 1 frame a frame (Terreno ↔ Casa) */}
        <ScrollVideoSequence
          id={VIDEO_1.id}
          desktopDir={VIDEO_1.desktopDir}
          mobileDir={VIDEO_1.mobileDir}
          desktopCount={VIDEO_1.desktopCount}
          mobileCount={VIDEO_1.mobileCount}
          ariaLabel={VIDEO_1.ariaLabel}
          stages={VIDEO_1.stages}
          fitMode="bottom-contain"
          eager
          portalZoom
          className="seq-hero"
        >
          {({ introRef }) => (
            <div ref={introRef} className="hero-overlay container">
              <div className="hero-copy">
                <span className="eyebrow hero-anim">{HERO.eyebrow}</span>
                <h1 className="hero-title hero-anim">{HERO.title}</h1>
                <p className="hero-sub hero-anim hide-mobile">{HERO.subtitle}</p>
                <p className="hero-sub hero-anim only-mobile">{HERO.bodyMobile}</p>

                <div className="hero-actions hero-anim">
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                  >
                    <span>{HERO.ctaLabel}</span>
                    <ArrowUpRight size={18} strokeWidth={1.5} aria-hidden="true" />
                  </a>
                  <span className="scroll-cue">
                    <ArrowDown size={15} strokeWidth={1.5} aria-hidden="true" />
                    <span>{HERO.scrollHint}</span>
                  </span>
                </div>
              </div>
            </div>
          )}
        </ScrollVideoSequence>

        {/* ATO IIa — Manifesto "Arquitetura padrão premium" (Tagline Reveal B11 + E5) */}
        <ManifestoReveal />

        {/* ATO IIb — Estudo de Luz Solar interativo (07h -> 21h) preparando a virada do Vídeo 2 */}
        <EstudoSolar />

        {/* ATO IIc — Abertura do Vídeo 2: o título fica ACIMA da planta (fora da moldura), não por cima do desenho */}
        {/* No PC o título fica neste bloco, acima da moldura da planta. No celular a planta é desenhada
            baixa e sobra espaço limpo em cima dela, então lá o título continua dentro da cena (abaixo). */}
        <header id="da-planta" className="blueprint-intro">
          <div className="container hide-mobile">
            <div className="blueprint-copy">
              <span className="eyebrow">{VIDEO_2.eyebrow}</span>
              <h2 className="blueprint-title">{VIDEO_2.title}</h2>
              <p className="blueprint-sub">{VIDEO_2.subtitle}</p>
            </div>
          </div>
        </header>

        {/* ATO IIc — Vídeo 2 frame a frame (Planta clara -> Casa iluminada noturna) */}
        <ScrollVideoSequence
          id={VIDEO_2.id}
          desktopDir={VIDEO_2.desktopDir}
          mobileDir={VIDEO_2.mobileDir}
          desktopCount={VIDEO_2.desktopCount}
          mobileCount={VIDEO_2.mobileCount}
          ariaLabel={VIDEO_2.ariaLabel}
          stages={VIDEO_2.stages}
          themeShift={VIDEO_2.themeShift}
          fitMode="center-low"
          eager={false}
          coverHold
          className="seq-blueprint"
        >
          {({ introRef }) => (
            <div ref={introRef} className="blueprint-overlay container only-mobile">
              <div className="blueprint-copy">
                <span className="eyebrow">{VIDEO_2.eyebrow}</span>
                <h2 className="blueprint-title">{VIDEO_2.title}</h2>
                <p className="blueprint-sub">{VIDEO_2.bodyMobile}</p>
              </div>
            </div>
          )}
        </ScrollVideoSequence>

        {/* ATO IIIa — Folha opaca que cobre o Vídeo 2 + Comparador Antes & Depois (E29) */}
        <ComparadorObra />

        {/* ATO IIIb — Galeria Editorial Horizontal (OH Architecture / E38 + E1) */}
        <GaleriaProjetos />

        {/* ATO IIIc — Processo em 4 etapas com trilho vivo no scroll */}
        <ProcessoEtapas />

        {/* ATO IIId — Dúvidas Frequentes (E37) + botão WhatsApp */}
        <FaqAcordeao />

        {/* ATO IIIe — Briefing com SeletorProprio */}
        <BriefingForm />
      </main>

      {/* Rodapé limpo e editorial (sem nome gigante, conforme Regra 02) */}
      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <span className="footer-name">{BRAND.name}</span>
            <span className="footer-meta">
              {BRAND.tagline} · {BRAND.city}
            </span>
          </div>

          <div className="footer-links">
            <a href={buildWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
            <a href={BRAND.instagramUrl} target="_blank" rel="noopener noreferrer">
              Instagram ({BRAND.instagramHandle})
            </a>
            <a href="#briefing" onClick={(e) => handleNavClick(e, '#briefing')}>
              Solicitar briefing
            </a>
          </div>

          <p className="footer-note">
            © {new Date().getFullYear()} {BRAND.name}. {FOOTER.legal} {FOOTER.note}
          </p>
        </div>
      </footer>

      {/* Botão flutuante WhatsApp (visível no editorial, some no Hero, nos Vídeos e no Briefing) */}
      <a
        href={buildWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        className={`floating-whatsapp${hideFloatingCta ? ' is-hidden' : ''}`}
        aria-label="Conversar pelo WhatsApp"
      >
        <MessageCircle size={20} strokeWidth={1.6} aria-hidden="true" />
        <span>WhatsApp</span>
      </a>

      {/* Blur gradual discreto no rodapé da tela (E2 — oculto nos vídeos presos) */}
      <div className={`gradual-blur${inPinnedStage ? ' is-hidden' : ''}`} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}

export default App;
