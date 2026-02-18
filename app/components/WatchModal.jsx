"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import MagneticButton from "./MagneticButton";
import soundEngine from "../lib/soundEngine";

/* ═══════════════════════════════════════════════════════════════════
   WatchModal — Fullscreen luxury watch detail overlay
   ─────────────────────────────────────────────────────────────────
   Left: Atmospheric carousel with parallax.
   Right: Detailed specifications and storytelling.
   ═══════════════════════════════════════════════════════════════════ */

export default function WatchModal({ watch, isOpen, onClose }) {
  const modalRef = useRef(null);
  const imageRef = useRef(null);
  const contentRef = useRef(null);
  const dotsRef = useRef(null);
  const thumbnailsRef = useRef(null);
  const gearRef = useRef(null);
  const indicatorRef = useRef(null);

  const [activeImage, setActiveImage] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // ── Preload Images ────────────────────────────────────────────────
  useEffect(() => {
    if (isOpen && watch && watch.images) {
      watch.images.forEach((img) => {
        const image = new window.Image();
        image.src = img.src;
      });
      // Reset state on open
      setActiveImage(0);
      setIsTransitioning(false);
    }
  }, [isOpen, watch]);

  // ── Image Transition Logic ────────────────────────────────────────
  const changeImage = useCallback((newIndex) => {
    if (isTransitioning || newIndex === activeImage) return;
    setIsTransitioning(true);

    // Fade out current
    gsap.to(imageRef.current, {
      opacity: 0,
      scale: 0.96,
      duration: 0.3,
      ease: "power2.in",
      onComplete: () => {
        setActiveImage(newIndex);
        // Fade in new
        gsap.fromTo(
          imageRef.current,
          { opacity: 0, scale: 0.96 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.4,
            ease: "power2.out",
            onComplete: () => setIsTransitioning(false),
          }
        );
      },
    });

    soundEngine.playHover(); // Use hover sound for subtle click feedback
  }, [isTransitioning, activeImage]);

  // ── Disable Lenis & Body Scroll ───────────────────────────────────
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      if (window.lenis) window.lenis.stop();
    } else {
      document.body.style.overflow = "";
      if (window.lenis) window.lenis.start();
    }
    return () => {
      document.body.style.overflow = "";
      if (window.lenis) window.lenis.start();
    };
  }, [isOpen]);

  // ── Scroll Indicator Logic ────────────────────────────────────────
  useEffect(() => {
    const panel = contentRef.current;
    const indicator = indicatorRef.current;
    if (!panel || !indicator) return;

    const handleScroll = () => {
      if (panel.scrollTop > 50) {
        indicator.classList.add('hidden');
      } else {
        indicator.classList.remove('hidden');
      }
    };

    // Ensure wheel event isn't blocked by anything
    const handleWheel = (e) => {
      e.stopPropagation();
    };

    panel.addEventListener('scroll', handleScroll);
    panel.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      panel.removeEventListener('scroll', handleScroll);
      panel.removeEventListener('wheel', handleWheel);
    };
  }, [isOpen]); // Re-attach when opened

  // ── OPEN Animation ────────────────────────────────────────────────
  useEffect(() => {
    if (!isOpen || !watch || !modalRef.current) return;

    // Document body already handled above
    const modal = modalRef.current;
    modal.style.display = "grid";

    // Dispatch event for ScrollProgress to hide
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent('modalOpen'));
    }

    const tl = gsap.timeline();

    // 1. Curtain slides up
    tl.fromTo(
      modal,
      { clipPath: "inset(100% 0 0 0)" },
      { clipPath: "inset(0% 0 0 0)", duration: 0.8, ease: "power4.inOut" }
    );

    // 2. Left panel image float in
    if (imageRef.current) {
      tl.fromTo(
        imageRef.current,
        { opacity: 0, scale: 0.88, y: 20 },
        { opacity: 1, scale: 1, y: 0, duration: 1.0, ease: "power3.out" },
        "-=0.4" // Overlap with curtain
      );
    }

    // 3. Dot indicators slide up
    if (dotsRef.current) {
      tl.fromTo(
        dotsRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
        "-=0.6"
      );
    }

    // 4. Thumbnail strip fade in
    if (thumbnailsRef.current) {
      tl.fromTo(
        thumbnailsRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.6 },
        "-=0.5"
      );
    }

    // 5. Right side content staggers in
    if (contentRef.current) {
      const items = contentRef.current.querySelectorAll(".wm-anim");
      if (items.length) {
        tl.fromTo(
          items,
          { opacity: 0, x: 30 },
          {
            opacity: 1,
            x: 0,
            duration: 0.6,
            stagger: 0.06,
            ease: "power2.out",
          },
          "-=0.6"
        );
      }
    }

    // 6. Gear rotation (start after sequence)
    if (gearRef.current) {
      gsap.to(gearRef.current, {
        rotation: 360,
        duration: 4,
        repeat: -1,
        ease: "none",
        delay: 1.2
      });
    }

    return () => {
      tl.kill();
    };
  }, [isOpen, watch]);

  // ── CLOSE Animation ───────────────────────────────────────────────
  const handleClose = useCallback(() => {
    if (!modalRef.current) return;
    soundEngine.playModalClose();

    const tl = gsap.timeline({
      onComplete: () => {
        if (modalRef.current) modalRef.current.style.display = "none";
        document.body.style.overflow = "";
        onClose();
        // Dispatch event for ScrollProgress to show
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent('modalClose'));
        }
      },
    });

    // Fade content
    if (contentRef.current) {
      tl.to(contentRef.current, { opacity: 0, duration: 0.3, ease: "power2.in" }, 0);
    }
    // Fade Left Panel Elements
    if (imageRef.current) tl.to(imageRef.current, { opacity: 0, duration: 0.3 }, 0);
    if (dotsRef.current) tl.to(dotsRef.current, { opacity: 0, duration: 0.3 }, 0);
    if (thumbnailsRef.current) tl.to(thumbnailsRef.current, { opacity: 0, duration: 0.3 }, 0);

    // Slide modal down
    tl.to(
      modalRef.current,
      {
        clipPath: "inset(0% 0 100% 0)",
        duration: 0.6,
        ease: "power3.inOut",
      },
      0.15
    );
  }, [onClose]);

  // ── ESC to close ──────────────────────────────────────────────────
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => { if (e.key === "Escape") handleClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, handleClose]);

  if (!watch) return null;

  // Use the images array if available, otherwise fallback to single image
  const images = watch.images || [
    { src: watch.heroImage || watch.image, label: "Front View" }
  ];

  const currentImageObj = images[activeImage] || images[0];

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: MODAL_CSS }} />

      <div ref={modalRef} className="wm-modal" style={{ display: "none" }}>

        {/* ── LEFT: Image panel ──────────────────────────────────── */}
        <div className="wm-image-panel">

          {/* Atmospheric Layers */}
          <div className="wm-layer-bg" />
          <div className="wm-layer-spotlight" />
          <div className="wm-layer-vignette" />
          <div className="wm-layer-gradient-right" />

          {/* Main Image Carousel */}
          <div className="wm-carousel-container">
            <div
              ref={imageRef}
              className="wm-main-image-wrap"
            >
              <Image
                src={currentImageObj.src}
                alt={watch.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="wm-image"
                priority
              />
            </div>
          </div>

          {/* Navigation Arrows */}
          <button
            className={`wm-nav-arrow wm-arrow-left ${activeImage === 0 ? 'hidden' : ''}`}
            onClick={(e) => { e.stopPropagation(); changeImage(activeImage - 1); }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" /></svg>
          </button>

          <button
            className={`wm-nav-arrow wm-arrow-right ${activeImage === images.length - 1 ? 'hidden' : ''}`}
            onClick={(e) => { e.stopPropagation(); changeImage(activeImage + 1); }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6" /></svg>
          </button>


          {/* Thumbnail Strip (Bottom) */}
          <div ref={thumbnailsRef} className="wm-thumbnail-strip">
            {images.map((img, idx) => (
              <div
                key={idx}
                className={`wm-thumbnail ${activeImage === idx ? 'active' : ''}`}
                onClick={(e) => { e.stopPropagation(); changeImage(idx); }}
              >
                <Image src={img.src} alt="thumb" fill className="object-cover" />
              </div>
            ))}
          </div>

          {/* Dot Indicators */}
          <div ref={dotsRef} className="wm-dots-container">
            {/* Active Image Label */}
            <p className="wm-image-label">{currentImageObj.label}</p>

            <div className="wm-dots-row">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  className={`wm-dot ${activeImage === idx ? 'active' : ''}`}
                  onClick={(e) => { e.stopPropagation(); changeImage(idx); }}
                />
              ))}
            </div>
          </div>

        </div>

        {/* ── RIGHT: Details panel ───────────────────────────────── */}
        <div ref={contentRef} className="wm-detail-panel">
          {/* Close */}
          <button
            className="wm-close"
            onClick={handleClose}
            aria-label="Close"
          >
            <span className="wm-close-line wm-close-1" />
            <span className="wm-close-line wm-close-2" />
          </button>

          {/* Scroll Indicator */}
          <div ref={indicatorRef} className="wm-scroll-indicator">
            SCROLL FOR MORE ↓
          </div>

          {/* Content */}
          <div className="wm-detail-inner">
            <p className="wm-label wm-anim">THE COLLECTION</p>
            <h2 className="wm-name wm-anim">{watch.name}</h2>

            <div className="wm-ref-row wm-anim">
              <p className="wm-reference">{watch.reference}</p>
              {/* Movement Hint */}
              <div className="wm-movement-hint">
                <svg ref={gearRef} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(212,175,55,0.4)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                  <circle cx="12" cy="12" r="7" />
                </svg>
                <span>Swiss Automatic Movement</span>
              </div>
            </div>

            <div className="wm-gold-line wm-anim" />
            <p className="wm-tagline wm-anim">{watch.tagline}</p>
            <p className="wm-desc wm-anim">{watch.description}</p>

            {/* Specs */}
            <p className="wm-label wm-anim" style={{ marginBottom: 20 }}>
              SPECIFICATIONS
            </p>
            <div className="wm-specs wm-anim">
              {watch.specs.map((s, i) => (
                <div key={s.label} className={`wm-spec-item ${i % 2 === 0 ? 'even' : 'odd'}`}>
                  <span className="wm-spec-label">{s.label}</span>
                  <span className="wm-spec-value">{s.value}</span>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="wm-ctas wm-anim">
              <MagneticButton className="wm-cta-primary">
                REQUEST PRIVATE VIEWING
              </MagneticButton>
              <MagneticButton className="wm-cta-secondary">
                DOWNLOAD SPECS
              </MagneticButton>
            </div>

            {/* Share/Wishlist */}
            <div className="wm-actions-row wm-anim">
              <button className="wm-action-btn">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                ADD TO WISHLIST
              </button>
              <button className="wm-action-btn">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path><polyline points="16 6 12 2 8 6"></polyline><line x1="12" y1="2" x2="12" y2="15"></line></svg>
                SHARE
              </button>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   CSS
   ═══════════════════════════════════════════════════════════════════ */
const MODAL_CSS = `
/* ── Modal shell ────────────────────────────────────────────────── */
.wm-modal {
  position: fixed;
  inset: 0;
  z-index: 2000;
  background: #0a0a0a;
  display: grid;
  grid-template-columns: 50fr 50fr;
  overflow: hidden;
}

/* ── Left panel (Atmospheric) ───────────────────────────────────── */
.wm-image-panel {
  position: relative;
  background: #0d0d0d;
  width: 100%;
  height: 100%;
  overflow: hidden;
  display: flex; /* Centering fallback */
  align-items: center;
  justify-content: center;
}

/* Atmospheric Layers */
.wm-layer-bg {
    position: absolute; inset: 0;
    background: #0d0d0d;
    z-index: 0;
}
.wm-layer-spotlight {
    position: absolute; top: 50%; left: 50%;
    transform: translate(-50%, -50%);
    width: 80%; height: 80%;
    background: radial-gradient(ellipse at center, rgba(212,175,55,0.08) 0%, rgba(212,175,55,0.03) 35%, transparent 70%);
    pointer-events: none;
    z-index: 1;
}
.wm-layer-vignette {
    position: absolute; bottom: 0; left: 0; right: 0;
    height: 40%;
    background: linear-gradient(to top, rgba(10,10,10,0.8) 0%, transparent 100%);
    pointer-events: none;
    z-index: 2;
}
.wm-layer-gradient-right {
    position: absolute; right: 0; top: 0; bottom: 0;
    width: 80px;
    background: linear-gradient(to left, rgba(10,10,10,0.9) 0%, transparent 100%);
    pointer-events: none;
    z-index: 2;
}

/* Carousel */
.wm-carousel-container {
    position: absolute;
    top: 50%; left: 50%;
    transform: translate(-50%, -50%);
    width: 90%;
    height: 88%;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 3;
    pointer-events: none; /* Let clicks pass to arrows/dots/thumbnails */
}

.wm-main-image-wrap {
    width: 100%;
    height: 100%;
    position: relative;
    will-change: opacity, transform;
}

.wm-image {
    width: 100%;
    height: 100%;
    object-fit: contain !important;
    max-width: none;
    max-height: none;
    filter: drop-shadow(0 40px 100px rgba(0,0,0,0.95)) drop-shadow(0 0 80px rgba(212,175,55,0.1));
}

/* Navigation Arrows */
.wm-nav-arrow {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 40px; height: 40px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 50%;
    color: rgba(255,255,255,0.6);
    z-index: 5;
    cursor: none;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.3s ease;
}
.wm-arrow-left { left: 30px; }
.wm-arrow-right { right: 30px; }

.wm-nav-arrow:hover {
    background: rgba(255,255,255,0.08);
    border-color: rgba(212,175,55,0.4);
    transform: translateY(-50%) scale(1.08);
    color: #fff;
}
.wm-nav-arrow.hidden { display: none; }

/* Thumbnail Strip */
.wm-thumbnail-strip {
    position: absolute;
    bottom: 100px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    gap: 12px;
    z-index: 4;
}
.wm-thumbnail {
    width: 65px; height: 65px;
    position: relative;
    border: 1.5px solid rgba(255,255,255,0.1);
    cursor: none;
    transition: all 0.3s ease;
}
.wm-thumbnail.active {
    border-color: rgba(212,175,55,0.5);
    filter: brightness(1.2);
}
.wm-thumbnail:hover {
    border-color: rgba(255,255,255,0.3);
}

/* Dots & Label */
.wm-dots-container {
    position: absolute;
    bottom: 45px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 4;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
}
.wm-image-label {
    font-family: var(--font-inter), sans-serif;
    font-size: 9px;
    letter-spacing: 0.4em;
    color: rgba(255,255,255,0.3);
    text-transform: uppercase;
    margin: 0;
}
.wm-dots-row {
    display: flex;
    gap: 10px;
    align-items: center;
}
.wm-dot {
    width: 6px; height: 6px;
    border-radius: 50%;
    background: rgba(255,255,255,0.2);
    border: none;
    cursor: none;
    padding: 0;
    transition: all 0.3s ease;
}
.wm-dot.active {
    background: #D4AF37;
    width: 20px;
    border-radius: 3px;
    transform: scale(1); /* No scale needed if width changes, visual pref */
}


/* ── Right panel ────────────────────────────────────────────────── */
.wm-detail-panel {
  position: relative;
  width: 100%;
  height: 100%;
  overflow-y: scroll; /* Force scrollbar */
  overflow-x: hidden;
  overscroll-behavior: contain; /* Stop scroll chaining */
  background: #0a0a0a;
  padding: 0;
  display: block;
  z-index: 10;
  -webkit-overflow-scrolling: touch;
}

/* Bottom fade to indicate more content */
.wm-detail-panel::after {
  content: '';
  position: sticky;
  bottom: 0;
  left: 0;
  right: 0;
  height: 80px;
  background: linear-gradient(to top, rgba(10,10,10,1) 0%, rgba(10,10,10,0.9) 40%, transparent 100%);
  pointer-events: none;
  z-index: 20;
}

/* Elegant Scrollbar */
.wm-detail-panel::-webkit-scrollbar {
  width: 6px;
}
.wm-detail-panel::-webkit-scrollbar-track {
  background: rgba(255,255,255,0.05);
}
.wm-detail-panel::-webkit-scrollbar-thumb {
  background: rgba(212,175,55,0.4);
  border-radius: 3px;
}
.wm-detail-panel::-webkit-scrollbar-thumb:hover {
  background: rgba(212,175,55,0.6);
}

.wm-detail-inner {
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
  min-height: 100%;
  padding: 100px 60px 160px 60px;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 0;
}

/* Scroll Indicator */
.wm-scroll-indicator {
  position: absolute;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  font-family: var(--font-inter), sans-serif;
  font-size: 9px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: rgba(212,175,55,0.5);
  display: flex;
  align-items: center;
  gap: 6px;
  pointer-events: none;
  z-index: 30;
  opacity: 1;
  transition: opacity 0.3s ease;
  animation: wm-bounce 2s infinite;
}
.wm-scroll-indicator.hidden {
  opacity: 0;
}
@keyframes wm-bounce {
  0%, 20%, 50%, 80%, 100% {transform: translateX(-50%) translateY(0);}
  40% {transform: translateX(-50%) translateY(-5px);}
  60% {transform: translateX(-50%) translateY(-3px);}
}

/* Close button - Fixed to stay visible */
.wm-close {
  position: fixed;
  top: 32px;
  right: 40px;
  width: 32px;
  height: 32px;
  background: none;
  border: none;
  cursor: none;
  z-index: 2100; /* Above everything */
  transition: transform 0.3s ease;
}
.wm-close:hover { transform: rotate(90deg); }

.wm-close-line {
  position: absolute;
  top: 50%; left: 0;
  width: 100%;
  height: 1px;
  background: rgba(255,255,255,0.6);
  transition: background 0.3s ease;
}
.wm-close:hover .wm-close-line { background: #fff; }
.wm-close-1 { transform: translateY(-50%) rotate(45deg); }
.wm-close-2 { transform: translateY(-50%) rotate(-45deg); }

/* Typography & Spacing */
.wm-label {
  font-family: var(--font-inter), sans-serif;
  font-size: 10px;
  letter-spacing: 0.4em;
  color: #D4AF37;
  text-transform: uppercase;
  margin: 0 0 20px 0;
}

.wm-name {
  font-family: var(--font-playfair), serif;
  font-size: clamp(36px, 4vw, 56px);
  font-weight: 300;
  color: #ffffff;
  line-height: 1.1;
  margin: 0 0 12px 0;
}

.wm-ref-row {
    display: flex;
    align-items: center;
    gap: 20px;
    margin-bottom: 24px;
}

.wm-reference {
  font-family: var(--font-inter), sans-serif;
  font-size: 11px;
  letter-spacing: 0.2em;
  color: rgba(255,255,255,0.35);
  margin: 0;
}

.wm-movement-hint {
    display: flex;
    align-items: center;
    gap: 8px;
}
.wm-movement-hint span {
    font-family: var(--font-inter), sans-serif;
    font-size: 10px;
    color: rgba(255,255,255,0.3);
    letter-spacing: 0.2em;
    text-transform: uppercase;
}

.wm-gold-line {
  width: 40px;
  height: 1px;
  background: #D4AF37;
  margin: 0 0 28px 0;
}

.wm-tagline {
  font-family: var(--font-playfair), serif;
  font-style: italic;
  font-size: 19px;
  color: rgba(255,255,255,0.65);
  margin: 0 0 32px 0;
  line-height: 1.5;
}

.wm-desc {
  font-family: var(--font-inter), sans-serif;
  font-size: 14px;
  font-weight: 300;
  color: rgba(255,255,255,0.6);
  line-height: 1.8;
  max-width: 100%;
  margin: 0 0 48px 0;
}

/* Specs grid */
.wm-specs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  width: 100%;
  border-top: 1px solid rgba(255,255,255,0.06);
  margin-bottom: 48px;
}

.wm-spec-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px 0;
  border-bottom: 1px solid rgba(255,255,255,0.06);
}
.wm-spec-item.even {
    background: rgba(255,255,255,0.015);
    padding-left: 20px;
}
.wm-spec-item.odd {
    padding-right: 20px;
}
.wm-spec-item.even {
    background: rgba(255,255,255,0.02);
}

.wm-spec-label {
  font-family: var(--font-inter), sans-serif;
  font-size: 10px;
  color: rgba(255,255,255,0.35);
  letter-spacing: 0.2em;
  text-transform: uppercase;
  display: flex; align-items: center;
}

.wm-spec-value {
  font-family: var(--font-inter), sans-serif;
  font-size: 13px;
  color: rgba(255,255,255,0.85);
}

/* CTAs */
.wm-ctas {
  display: flex;
  width: 100%;
  gap: 16px;
  margin-top: 0;
  margin-bottom: 24px;
  flex-shrink: 0;
}

.wm-cta-primary,
.wm-cta-secondary {
  flex: 1;
  min-width: 0;
  text-align: center;
  justify-content: center;
  white-space: nowrap;
}

.wm-cta-primary {
  background: #D4AF37;
  color: #0a0a0a;
  border: none;
  padding: 18px 24px;
  font-family: var(--font-inter), sans-serif;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.15em;
  cursor: none;
  transition: all 0.3s ease;
}
.wm-cta-primary:hover { 
  filter: brightness(0.9);
  transform: translateY(-1px);
}

.wm-cta-secondary {
  background: transparent;
  color: rgba(255,255,255,0.8);
  border: 1px solid rgba(255,255,255,0.2);
  padding: 18px 24px;
  font-family: var(--font-inter), sans-serif;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.15em;
  cursor: none;
  transition: all 0.3s ease;
}
.wm-cta-secondary:hover {
  border-color: #D4AF37;
  color: #D4AF37;
  transform: translateY(-1px);
}

.wm-actions-row {
    display: flex;
    gap: 32px;
    margin-top: 8px;
    margin-bottom: 0;
    align-items: center;
    justify-content: center;
    width: 100%;
}
.wm-action-btn {
    background: none; border: none; padding: 10px;
    display: flex; align-items: center; gap: 8px;
    font-family: var(--font-inter), sans-serif;
    font-size: 10px;
    letter-spacing: 0.15em;
    color: rgba(255,255,255,0.4);
    cursor: none;
    transition: all 0.3s ease;
}
.wm-action-btn:hover {
    color: #D4AF37;
}


/* ── Responsive ─────────────────────────────────────────────────── */
@media (max-width: 1024px) {
  .wm-modal { grid-template-columns: 45fr 55fr; }
  .wm-detail-panel { padding: 60px 40px; }
  
  .wm-image-panel { width: 100%; }
  .wm-carousel-container { width: 90%; height: 70%; }
  .wm-thumbnail-strip { bottom: 60px; }
  .wm-thumbnail { width: 50px; height: 50px; }
  
  .wm-ctas { flex-direction: column; }
  .wm-cta-primary, .wm-cta-secondary { width: 100%; text-align: center; }
}

@media (max-width: 768px) {
  .wm-modal {
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow-y: auto; /* Main scroll */
  }
  
  .wm-image-panel {
    height: 50vh;
    min-height: 400px; /* Minimum height for image */
    flex-shrink: 0;
  }
  
  .wm-detail-panel {
    height: auto;
    min-height: auto;
    overflow: visible; /* Let modal scroll */
    padding: 0;
  }

  .wm-detail-inner {
    padding: 40px 24px 100px 24px;
    min-height: auto;
  }
  
  .wm-ctas {
    flex-direction: column;
    gap: 12px;
  }
  
  .wm-cta-primary,
  .wm-cta-secondary {
    width: 100%;
  }

  .wm-specs {
    grid-template-columns: 1fr;
  }
  
  .wm-close { top: 20px; right: 20px; z-index: 2200; width: 40px; height: 40px; background: rgba(0,0,0,0.5); border-radius: 50%; display: flex; align-items: center; justify-content: center; }
  .wm-close-line { width: 50%; left: 25%; }
}
`;
