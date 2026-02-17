"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { gsap } from "../lib/gsap";
import soundEngine from "../lib/soundEngine";

/* ═══════════════════════════════════════════════════════════════════
   Header — Luxury fixed navigation for APEX HOROLOGIE
   ─────────────────────────────────────────────────────────────────
   [Collection] [Heritage] ——— APEX | HOROLOGIE ——— [Boutiques] [Contact]

   Props:
     isLoaded — triggers entrance animation after loading screen
   ═══════════════════════════════════════════════════════════════════ */

const NAV_LEFT = [
  { label: "Collection", target: "#collection" },
  { label: "Heritage", target: "#heritage" },
];
const NAV_RIGHT = [
  { label: "Boutiques", target: "#contact" },
  { label: "Contact", target: "#contact" },
];

export default function Header({ isLoaded }) {
  const headerRef = useRef(null);
  const navLinksRef = useRef([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState(""); // Track active section for styling
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  /* ── Entrance animation after loading screen ──────────────────── */
  useEffect(() => {
    if (!isLoaded || !headerRef.current) return;

    const links = navLinksRef.current.filter(Boolean);
    const tl = gsap.timeline();

    tl.fromTo(
      headerRef.current,
      { opacity: 0, y: -20 },
      { opacity: 1, y: 0, duration: 0.8, ease: "power2.out", delay: 0.3 }
    );
    if (links.length) {
      tl.fromTo(
        links,
        { opacity: 0, y: -8 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power2.out" },
        "-=0.4"
      );
    }
  }, [isLoaded]);

  /* ── Active Section Detection ──────────────────────────────────── */
  useEffect(() => {
    const observerStyles = {
      root: null,
      rootMargin: "-40% 0px -40% 0px", // Middle 20% of screen triggers change
      threshold: 0
    };

    const handleIntersect = (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveSection("#" + entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(handleIntersect, observerStyles);
    const sections = document.querySelectorAll("section[id]");
    sections.forEach(sec => observer.observe(sec));

    return () => observer.disconnect();
  }, [isLoaded]);

  /* ── Scroll: hide/show + transparent/solid ────────────────────── */
  const handleScroll = useCallback(() => {
    if (ticking.current) return;
    ticking.current = true;

    requestAnimationFrame(() => {
      const currentY = window.scrollY;
      const heroH = window.innerHeight;

      // Transparent → solid
      setScrolled(currentY > heroH * 0.5);

      // Hide on scroll down (past 100px), show on scroll up
      if (headerRef.current && currentY > 100) {
        if (currentY > lastScrollY.current + 10) {
          gsap.to(headerRef.current, { yPercent: -100, duration: 0.3, ease: "power2.in", overwrite: true });
        } else if (currentY < lastScrollY.current - 10) {
          gsap.to(headerRef.current, { yPercent: 0, duration: 0.4, ease: "power2.out", overwrite: true });
        }
      } else if (headerRef.current && currentY <= 100) {
        gsap.to(headerRef.current, { yPercent: 0, duration: 0.4, ease: "power2.out", overwrite: true });
      }

      lastScrollY.current = currentY;
      ticking.current = false;
    });
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  /* ── Smooth-scroll nav click ──────────────────────────────────── */
  const handleNavClick = useCallback((e, target) => {
    soundEngine.playNavScroll();
    e.preventDefault();
    setMobileOpen(false);

    const el = document.querySelector(target);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }, []);

  /* ── Mobile menu body scroll lock ─────────────────────────────── */
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  /* ── Collect link refs ────────────────────────────────────────── */
  const setLinkRef = useCallback((el, i) => {
    navLinksRef.current[i] = el;
  }, []);

  return (
    <>
      {/* ── Responsive styles ────────────────────────────────────── */}
      <style dangerouslySetInnerHTML={{ __html: HEADER_CSS }} />

      {/* ── Header ───────────────────────────────────────────────── */}
      <header
        ref={headerRef}
        className={`ah-header ${scrolled ? "ah-header--solid" : ""}`}
        style={{ opacity: isLoaded ? undefined : 0 }}
      >
        <nav className="ah-nav">
          {/* Left links (desktop) */}
          <div className="ah-nav-left">
            {NAV_LEFT.map((item, i) => (
              <a
                key={item.label}
                ref={(el) => setLinkRef(el, i)}
                href={item.target}
                className={`ah-nav-link ${activeSection === item.target ? 'active' : ''}`}
                onMouseEnter={() => soundEngine.playHover()}
                onClick={(e) => handleNavClick(e, item.target)}
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Center logo */}
          <div className="ah-nav-logo">
            <span className="ah-logo-apex">APEX</span>
            <span className="ah-logo-divider">|</span>
            <span className="ah-logo-horologie">HOROLOGIE</span>
          </div>

          {/* Right links (desktop) */}
          <div className="ah-nav-right">
            {NAV_RIGHT.map((item, i) => (
              <a
                key={item.label}
                ref={(el) => setLinkRef(el, NAV_LEFT.length + i)}
                href={item.target}
                className={`ah-nav-link ${activeSection === item.target ? 'active' : ''}`}
                onMouseEnter={() => soundEngine.playHover()}
                onClick={(e) => handleNavClick(e, item.target)}
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Hamburger (mobile) */}
          <button
            className={`ah-hamburger ${mobileOpen ? "ah-hamburger--open" : ""}`}
            onClick={() => {
              soundEngine.playClick();
              setMobileOpen((v) => !v);
            }}
            aria-label="Toggle menu"
          >
            <span className="ah-hamburger-line" />
            <span className="ah-hamburger-line" />
            <span className="ah-hamburger-line" />
          </button>
        </nav>
      </header>

      {/* ── Mobile overlay ───────────────────────────────────────── */}
      <MobileMenu
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onNavClick={handleNavClick}
      />
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   Mobile full-screen menu
   ═══════════════════════════════════════════════════════════════════ */
const MOBILE_LINKS = [
  { label: "Collection", target: "#collection" },
  { label: "Heritage", target: "#heritage" },
  { label: "Boutiques", target: "#contact" },
  { label: "Contact", target: "#contact" },
];

function MobileMenu({ open, onNavClick }) {
  const overlayRef = useRef(null);
  const itemsRef = useRef([]);

  useEffect(() => {
    if (!overlayRef.current) return;

    if (open) {
      gsap.to(overlayRef.current, { opacity: 1, duration: 0.4, ease: "power2.out" });
      overlayRef.current.style.pointerEvents = "auto";
      gsap.fromTo(
        itemsRef.current.filter(Boolean),
        { x: 60, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.5, stagger: 0.08, ease: "power3.out", delay: 0.15 }
      );
    } else {
      gsap.to(overlayRef.current, { opacity: 0, duration: 0.3, ease: "power2.in" });
      overlayRef.current.style.pointerEvents = "none";
    }
  }, [open]);

  return (
    <div ref={overlayRef} className="ah-mobile-overlay">
      <div className="ah-mobile-menu">
        {MOBILE_LINKS.map((item, i) => (
          <a
            key={item.label}
            ref={(el) => { itemsRef.current[i] = el; }}
            href={item.target}
            className="ah-mobile-link"
            onMouseEnter={() => soundEngine.playHover()}
            onClick={(e) => onNavClick(e, item.target)}
          >
            {item.label}
          </a>
        ))}
        <p className="ah-mobile-footer">Swiss Precision Since 1879</p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   CSS — scoped via class prefix "ah-"
   ═══════════════════════════════════════════════════════════════════ */
const HEADER_CSS = `
/* ── Header base ────────────────────────────────────────────────── */
.ah-header {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 1000;
  height: 80px;
  display: flex;
  align-items: center;
  padding: 0 60px;
  background: transparent;
  border-bottom: 1px solid transparent;
  transition: background 0.5s ease, border-color 0.5s ease, height 0.5s ease;
  will-change: transform;
}

.ah-header--solid {
  background: rgba(10, 10, 10, 0.95);
  -webkit-backdrop-filter: blur(20px);
  backdrop-filter: blur(20px);
  border-bottom-color: rgba(212, 175, 55, 0.15);
  height: 64px;
}

/* ── Nav layout ─────────────────────────────────────────────────── */
.ah-nav {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  position: relative;
}

.ah-nav-left,
.ah-nav-right {
  display: flex;
  align-items: center;
}

.ah-nav-left { margin-right: 48px; }
.ah-nav-right { margin-left: 48px; }

/* ── Nav links ──────────────────────────────────────────────────── */
.ah-nav-link {
  font-family: var(--font-inter), 'Inter', system-ui, sans-serif;
  font-size: 10px;
  font-weight: 400;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.75);
  text-decoration: none;
  margin: 0 28px;
  position: relative;
  cursor: pointer;
  transition: color 0.3s ease;
  padding-bottom: 4px;
}

.ah-nav-link:hover,
.ah-nav-link.active { 
    color: #ffffff; 
}

.ah-nav-link.active {
    color: #D4AF37;
}

.ah-nav-link::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 1px;
  background: #D4AF37;
  transition: width 0.3s ease;
}

.ah-nav-link:hover::after,
.ah-nav-link.active::after { width: 100%; }

/* ── Logo ───────────────────────────────────────────────────────── */
.ah-nav-logo {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  user-select: none;
}

.ah-logo-apex {
  font-family: var(--font-playfair), 'Playfair Display', Georgia, serif;
  font-size: 18px;
  font-weight: 400;
  letter-spacing: 0.3em;
  color: #ffffff;
  line-height: 1;
}

.ah-logo-divider {
  color: #D4AF37;
  font-weight: 100;
  margin: 0 10px;
  opacity: 0.8;
  font-size: 18px;
  line-height: 1;
}

.ah-logo-horologie {
  font-family: var(--font-playfair), 'Playfair Display', Georgia, serif;
  font-size: 18px;
  font-weight: 300;
  letter-spacing: 0.3em;
  color: #ffffff;
  line-height: 1;
}

/* ── Hamburger ──────────────────────────────────────────────────── */
.ah-hamburger {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px;
  position: absolute;
  right: 0;
  z-index: 1001;
}

.ah-hamburger-line {
  display: block;
  width: 24px;
  height: 1px;
  background: #ffffff;
  transition: transform 0.4s cubic-bezier(0.76, 0, 0.24, 1),
              opacity 0.3s ease;
  transform-origin: center;
}

.ah-hamburger--open .ah-hamburger-line:nth-child(1) {
  transform: rotate(45deg) translateY(7px);
}
.ah-hamburger--open .ah-hamburger-line:nth-child(2) {
  opacity: 0;
  transform: scaleX(0);
}
.ah-hamburger--open .ah-hamburger-line:nth-child(3) {
  transform: rotate(-45deg) translateY(-7px);
}

/* ── Mobile overlay ─────────────────────────────────────────────── */
.ah-mobile-overlay {
  position: fixed;
  inset: 0;
  background: #0a0a0a;
  z-index: 999;
  opacity: 0;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ah-mobile-menu {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0;
}

.ah-mobile-link {
  font-family: var(--font-playfair), 'Playfair Display', Georgia, serif;
  font-size: 48px;
  font-weight: 300;
  color: #ffffff;
  letter-spacing: 0.1em;
  text-decoration: none;
  margin: 20px 0;
  transition: color 0.3s ease;
  cursor: pointer;
}

.ah-mobile-link:hover { color: #D4AF37; }

.ah-mobile-footer {
  margin-top: 60px;
  font-family: var(--font-inter), 'Inter', system-ui, sans-serif;
  font-size: 11px;
  color: #888888;
  letter-spacing: 0.3em;
  text-transform: uppercase;
}

/* ── Mobile breakpoint ──────────────────────────────────────────── */
@media (max-width: 768px) {
  .ah-header {
    padding: 0 24px;
    height: 64px;
  }
  .ah-header--solid {
    height: 56px;
  }
  .ah-nav-left,
  .ah-nav-right {
    display: none;
  }
  .ah-nav-logo {
    margin: 0 auto;
  }
  .ah-logo-apex { font-size: 15px; }
  .ah-logo-divider { font-size: 15px; margin: 0 8px; }
  .ah-logo-horologie { font-size: 15px; }
  .ah-hamburger {
    display: flex;
  }
  .ah-mobile-link {
    font-size: 36px;
    margin: 14px 0;
  }
}
`;
