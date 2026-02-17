"use client";

import { useEffect, useRef } from "react";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { gsap, ScrollTrigger } from "../lib/gsap";
import { useScrollParallax } from "../hooks/useParallax";
import MagneticButton from "./MagneticButton";

/* ═══════════════════════════════════════════════════════════════════
   Footer — Cinematic luxury footer for APEX HOROLOGIE
   ─────────────────────────────────────────────────────────────────
   1. Gold top border draws from center
   2. Big animated quote (word-by-word reveal)
   3. Three-column info (Brand · Boutiques · Correspondence)
   4. Social + legal bar
   ═══════════════════════════════════════════════════════════════════ */

const QUOTE_TEXT =
    "Time is not measured by clocks, but by moments that matter.";

const BOUTIQUES = [
    "Geneva · Atelier",
    "Mumbai · Taj Mahal Palace",
    "Dubai · DIFC",
    "Singapore · Marina Bay Sands",
];

export default function Footer() {
    const footerRef = useRef(null);
    const columnsRef = useRef(null);
    const topLinkRef = useRef(null);

    // Parallax Refs
    const borderRef = useScrollParallax(1.2);
    const accentRef = useScrollParallax(0.8);
    const quoteRef = useScrollParallax(0.4);

    useEffect(() => {
        const ctx = gsap.context(() => {
            /* ── Gold top border: scaleX 0 → 1 from center ──────── */
            gsap.fromTo(
                borderRef.current,
                { scaleX: 0 },
                {
                    scaleX: 1,
                    duration: 1.2,
                    ease: "power2.out",
                    scrollTrigger: {
                        trigger: footerRef.current,
                        start: "top 95%",
                        toggleActions: "play none none reverse",
                    },
                }
            );

            /* ── Accent text fades in ────────────────────────────── */
            gsap.fromTo(
                accentRef.current,
                { opacity: 0, y: 10 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.6,
                    ease: "power2.out",
                    scrollTrigger: {
                        trigger: quoteRef.current,
                        start: "top 90%",
                        toggleActions: "play none none reverse",
                    },
                }
            );

            /* ── Quote: word-by-word stagger reveal ──────────────── */
            const words = quoteRef.current?.querySelectorAll(".q-word");
            if (words?.length) {
                gsap.fromTo(
                    words,
                    { opacity: 0, y: 20 },
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.6,
                        stagger: 0.08,
                        ease: "power2.out",
                        scrollTrigger: {
                            trigger: quoteRef.current,
                            start: "top 85%",
                            toggleActions: "play none none reverse",
                        },
                    }
                );
            }

            /* ── Three columns stagger fade-up ───────────────────── */
            const cols = columnsRef.current?.querySelectorAll(".ft-col");
            if (cols?.length) {
                gsap.fromTo(
                    cols,
                    { opacity: 0, y: 30 },
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.8,
                        stagger: 0.15,
                        ease: "power2.out",
                        scrollTrigger: {
                            trigger: columnsRef.current,
                            start: "top 90%",
                            toggleActions: "play none none reverse",
                        },
                    }
                );
            }
        }, footerRef);

        return () => ctx.revert();
    }, [accentRef, borderRef, quoteRef]);

    const scrollToTop = (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    /* ── Split quote into word spans ───────────────────────────────── */
    const quoteWords = QUOTE_TEXT.split(" ").map((word, i) => (
        <span key={i} className="q-word" style={S.qWord}>
            {word}&nbsp;
        </span>
    ));

    return (
        <>
            <style dangerouslySetInnerHTML={{ __html: FOOTER_CSS }} />

            <footer id="footer" ref={footerRef} style={S.footer}>
                {/* ── 1. Gold top border ──────────────────────────────── */}
                <div ref={borderRef} style={S.topBorder} />

                {/* ── 2. Statement quote ──────────────────────────────── */}
                <div style={S.quoteSection}>
                    <p ref={accentRef} style={S.accent}>
                        — APEX HOROLOGIE —
                    </p>
                    <blockquote ref={quoteRef} style={S.quote}>
                        {quoteWords}
                    </blockquote>
                    <a ref={topLinkRef} href="#" onClick={scrollToTop} className="ft-top-link" style={S.backToTop}>
                        Back to Top
                    </a>
                </div>

                {/* ── 3. Three-column content ─────────────────────────── */}
                <div style={S.dividerThin} />
                <div ref={columnsRef} className="ft-columns" style={S.columns}>
                    {/* Brand */}
                    <div className="ft-col" style={S.col}>
                        <p style={S.brandLogo}>
                            <span style={S.brandApex}>APEX</span>
                            <span style={S.brandPipe}>&nbsp;|&nbsp;</span>
                            <span style={S.brandHoro}>HOROLOGIE</span>
                        </p>
                        <p style={S.brandSub}>Maîtres Horlogers</p>
                        <p style={S.brandEst}>Est. 1879 · Geneva</p>
                    </div>

                    {/* Boutiques */}
                    <div className="ft-col" style={S.col}>
                        <p style={S.colHeader}>BOUTIQUES</p>
                        {BOUTIQUES.map((b) => (
                            <p key={b} className="ft-link" style={S.colLink}>
                                {b}
                            </p>
                        ))}
                    </div>

                    {/* Correspondence */}
                    <div className="ft-col" style={S.col}>
                        <p style={S.colHeader}>CORRESPONDENCE</p>
                        <p style={S.colItalic}>Private Viewings by Appointment</p>
                        <a href="mailto:correspondence@apexhorologie.com" className="ft-email" style={S.colLink}>
                            correspondence@apexhorologie.com
                        </a>
                        <div style={S.goldMiniDivider} />
                        <p style={S.colSubLabel}>For press &amp; media inquiries:</p>
                        <a href="mailto:press@apexhorologie.com" className="ft-email" style={S.colLinkDim}>
                            press@apexhorologie.com
                        </a>
                    </div>
                </div>

                {/* ── 4. Social + legal bar ───────────────────────────── */}
                <div style={S.dividerThin} />
                <div className="ft-legal-bar" style={S.legalBar}>
                    <p style={S.copyright}>
                        © 2025 APEX HOROLOGIE. All rights reserved.
                    </p>

                    <p className="ft-legal-links" style={S.legalLinks}>
                        <span className="ft-legal-link">Privacy Policy</span>
                        <span style={S.legalDot}>·</span>
                        <span className="ft-legal-link">Terms of Service</span>
                        <span style={S.legalDot}>·</span>
                        <span className="ft-legal-link">Cookie Policy</span>
                    </p>

                    <div style={S.socials}>
                        {/* Instagram */}
                        <MagneticButton as="div" strength={0.5} radius={40}>
                            <a href="#" aria-label="Instagram" className="ft-social">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                                    <circle cx="12" cy="12" r="4" />
                                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                                </svg>
                            </a>
                        </MagneticButton>
                        {/* Facebook */}
                        <MagneticButton as="div" strength={0.5} radius={40}>
                            <a href="#" aria-label="Facebook" className="ft-social">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                                </svg>
                            </a>
                        </MagneticButton>
                        {/* X / Twitter */}
                        <MagneticButton as="div" strength={0.5} radius={40}>
                            <a href="#" aria-label="X" className="ft-social">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                                </svg>
                            </a>
                        </MagneticButton>
                    </div>
                </div>
            </footer>
        </>
    );
}

/* ═══════════════════════════════════════════════════════════════════
   Inline style objects
   ═══════════════════════════════════════════════════════════════════ */
const S = {
    footer: {
        background: "#0a0a0a",
        width: "100%",
        overflow: "hidden",
        position: "relative",
    },

    /* Top border */
    topBorder: {
        width: "100%",
        height: 1,
        background: "rgba(212, 175, 55, 0.25)",
        transformOrigin: "center",
    },

    /* Quote section */
    quoteSection: {
        padding: "100px 40px 80px",
        textAlign: "center",
        maxWidth: 960,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        alignItems: "center"
    },
    accent: {
        fontFamily: 'var(--font-inter), "Inter", system-ui, sans-serif',
        fontSize: 10,
        letterSpacing: "0.4em",
        color: "#D4AF37",
        marginBottom: 32,
        textTransform: "uppercase",
        opacity: 0,
    },
    quote: {
        fontFamily: 'var(--font-playfair), "Playfair Display", Georgia, serif',
        fontStyle: "italic",
        fontWeight: 300,
        fontSize: "clamp(32px, 5vw, 64px)",
        color: "#FFFFFF",
        lineHeight: 1.3,
        margin: 0,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
    },
    qWord: {
        display: "inline-block",
        opacity: 0,
    },
    backToTop: {
        fontFamily: 'var(--font-inter), "Inter", system-ui, sans-serif',
        fontSize: 9,
        letterSpacing: "0.3em",
        textTransform: "uppercase",
        color: "rgba(255,255,255,0.3)",
        marginTop: 60,
        textDecoration: "none",
        cursor: "pointer",
        transition: "color 0.3s ease"
    },

    /* Divider */
    dividerThin: {
        width: "100%",
        height: 1,
        background: "rgba(255,255,255,0.06)",
    },

    /* Columns */
    columns: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        maxWidth: 1000,
        margin: "0 auto",
        padding: "80px 40px",
        gap: 32,
    },
    col: {
        opacity: 0,
    },

    /* Brand column */
    brandLogo: {
        fontFamily: 'var(--font-playfair), "Playfair Display", Georgia, serif',
        fontSize: 16,
        letterSpacing: "0.3em",
        color: "#fff",
        marginBottom: 10,
        lineHeight: 1,
    },
    brandApex: { color: "#fff" },
    brandPipe: { color: "#D4AF37" },
    brandHoro: { color: "#fff" },
    brandSub: {
        fontFamily: 'var(--font-inter), "Inter", system-ui, sans-serif',
        fontSize: 10,
        color: "rgba(255,255,255,0.4)",
        letterSpacing: "0.3em",
        marginBottom: 6,
        textTransform: "uppercase",
    },
    brandEst: {
        fontFamily: 'var(--font-inter), "Inter", system-ui, sans-serif',
        fontSize: 10,
        color: "rgba(255,255,255,0.3)",
        letterSpacing: "0.2em",
    },

    /* Column headers */
    colHeader: {
        fontFamily: 'var(--font-inter), "Inter", system-ui, sans-serif',
        fontSize: 9,
        letterSpacing: "0.4em",
        color: "#D4AF37",
        marginBottom: 20,
        textTransform: "uppercase",
    },
    colLink: {
        fontFamily: 'var(--font-inter), "Inter", system-ui, sans-serif',
        fontSize: 11,
        fontWeight: 300,
        color: "rgba(255,255,255,0.5)",
        letterSpacing: "0.1em",
        lineHeight: 2.2,
        margin: 0,
        textDecoration: "none",
        display: "block",
    },
    colLinkDim: {
        fontFamily: 'var(--font-inter), "Inter", system-ui, sans-serif',
        fontSize: 11,
        fontWeight: 300,
        color: "rgba(255,255,255,0.4)",
        letterSpacing: "0.1em",
        lineHeight: 2.2,
        margin: 0,
        textDecoration: "none",
        display: "block",
    },
    colItalic: {
        fontFamily: 'var(--font-inter), "Inter", system-ui, sans-serif',
        fontSize: 11,
        color: "rgba(255,255,255,0.5)",
        fontStyle: "italic",
        marginBottom: 16,
    },
    goldMiniDivider: {
        width: 30,
        height: 1,
        background: "#D4AF37",
        margin: "16px 0",
        opacity: 0.5,
    },
    colSubLabel: {
        fontFamily: 'var(--font-inter), "Inter", system-ui, sans-serif',
        fontSize: 10,
        color: "rgba(255,255,255,0.3)",
        marginBottom: 6,
    },

    /* Legal bar */
    legalBar: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "28px 60px",
    },
    copyright: {
        fontFamily: 'var(--font-inter), "Inter", system-ui, sans-serif',
        fontSize: 10,
        color: "rgba(255,255,255,0.25)",
        letterSpacing: "0.1em",
        margin: 0,
    },
    legalLinks: {
        fontFamily: 'var(--font-inter), "Inter", system-ui, sans-serif',
        fontSize: 10,
        color: "rgba(255,255,255,0.25)",
        letterSpacing: "0.1em",
        margin: 0,
        display: "flex",
        alignItems: "center",
        gap: 8,
    },
    legalDot: {
        color: "#D4AF37",
    },
    socials: {
        display: "flex",
        alignItems: "center",
        gap: 20,
    },
};

/* ═══════════════════════════════════════════════════════════════════
   CSS for hover effects + responsive
   ═══════════════════════════════════════════════════════════════════ */
const FOOTER_CSS = `
.ft-link,
.ft-email {
  transition: color 0.3s ease;
  cursor: pointer;
}
.ft-link:hover,
.ft-email:hover {
  color: rgba(255,255,255,0.9) !important;
}
.ft-email:hover {
  color: #D4AF37 !important;
}

.ft-top-link:hover {
    color: #D4AF37 !important;
}

.ft-legal-link {
  cursor: pointer;
  transition: color 0.3s ease;
}
.ft-legal-link:hover {
  color: rgba(255,255,255,0.6);
}

.ft-social {
  color: rgba(255,255,255,0.35);
  transition: color 0.3s ease, transform 0.3s ease;
  display: inline-flex;
}
.ft-social:hover {
  color: #D4AF37;
  transform: scale(1.15);
}

/* ── Tablet ──────────────────────────────────────────────────────── */
@media (max-width: 1024px) {
  .ft-columns {
    grid-template-columns: 1fr 1fr !important;
    gap: 40px !important;
  }
}

/* ── Mobile ──────────────────────────────────────────────────────── */
@media (max-width: 768px) {
  .ft-columns {
    grid-template-columns: 1fr !important;
    text-align: center;
    padding: 60px 24px !important;
    gap: 48px !important;
  }
  .ft-legal-bar {
    flex-direction: column !important;
    gap: 20px !important;
    padding: 32px 24px !important;
    text-align: center;
  }
  .ft-legal-links {
    justify-content: center;
  }
  .ft-top-link {
      margin-top: 40px !important;
  }
}
`;
