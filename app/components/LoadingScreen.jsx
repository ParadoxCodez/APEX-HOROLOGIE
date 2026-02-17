"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

/* ═══════════════════════════════════════════════════════════════════
   LoadingScreen — Premium split-reveal intro for APEX HOROLOGIE
   ─────────────────────────────────────────────────────────────────
   A gold vertical hairline splits the screen. "APEX" slides from
   the left, "HOROLOGIE" from the right — meeting at the center.
   Then a confident curtain wipe reveals the page beneath.
   Total duration ≈ 3.8 s
   ═══════════════════════════════════════════════════════════════════ */

export default function LoadingScreen({ onComplete }) {
    const overlayRef = useRef(null);
    const contentRef = useRef(null);
    const lineRef = useRef(null);
    const apexRef = useRef(null);
    const horologieRef = useRef(null);
    const taglineRef = useRef(null);
    const yearRef = useRef(null);

    useEffect(() => {
        document.body.style.overflow = "hidden";

        const ctx = gsap.context(() => {
            /* ── Initial GSAP transforms ───────────────────────────── */
            gsap.set(lineRef.current, { xPercent: -50, yPercent: -50 });
            gsap.set(apexRef.current, {
                xPercent: -100,
                yPercent: -50,
                x: -400,
                opacity: 0,
            });
            gsap.set(horologieRef.current, {
                yPercent: -50,
                x: 400,
                opacity: 0,
            });
            gsap.set(taglineRef.current, { xPercent: -50, opacity: 0 });
            gsap.set(yearRef.current, { xPercent: -50, opacity: 0 });

            /* ── Master timeline ───────────────────────────────────── */
            const tl = gsap.timeline({
                onComplete: () => {
                    import("../lib/soundEngine").then((mod) => {
                        const soundEngine = mod.default;
                        soundEngine.init();
                        soundEngine.playLoadComplete();
                    });

                    document.body.style.overflow = "";
                    if (onComplete) onComplete();
                },
            });

            /* ─── BEAT 1 (0 – 0.6s): Gold hairline grows ─────────── */
            tl.fromTo(
                lineRef.current,
                { height: 0 },
                { height: "60vh", duration: 0.6, ease: "power2.out" },
                0
            );

            /* ─── BEAT 2 (0.4 – 1.2s): Text slides in ────────────── */
            tl.to(
                apexRef.current,
                { x: -16, opacity: 1, duration: 0.8, ease: "power3.out" },
                0.4
            );
            tl.to(
                horologieRef.current,
                { x: 16, opacity: 1, duration: 0.8, ease: "power3.out" },
                0.4
            );

            /* ─── BEAT 3 (1.2 – 1.5s): Glow pulse ────────────────── */
            tl.to(
                lineRef.current,
                {
                    boxShadow:
                        "0 0 15px #D4AF37, 0 0 40px rgba(212,175,55,0.5)",
                    duration: 0.15,
                    ease: "power2.out",
                },
                1.2
            );
            tl.to(
                lineRef.current,
                {
                    boxShadow:
                        "0 0 8px #D4AF37, 0 0 20px rgba(212,175,55,0.3)",
                    duration: 0.15,
                    ease: "power2.in",
                },
                1.35
            );

            /* ─── BEAT 4 (1.5 – 2.0s): Line morphs + text merges ── */
            tl.to(
                lineRef.current,
                {
                    width: 200,
                    height: 1,
                    y: 42,
                    duration: 0.5,
                    ease: "power2.inOut",
                },
                1.5
            );
            tl.to(
                apexRef.current,
                { x: -6, duration: 0.5, ease: "power2.inOut" },
                1.5
            );
            tl.to(
                horologieRef.current,
                { x: 6, duration: 0.5, ease: "power2.inOut" },
                1.5
            );

            /* ─── BEAT 5 (2.0 – 2.4s): Line fades, accents appear ─ */
            tl.to(
                lineRef.current,
                { width: 0, opacity: 0, duration: 0.4, ease: "power2.inOut" },
                2.0
            );
            tl.to(
                taglineRef.current,
                { opacity: 1, duration: 0.4, ease: "power2.out" },
                2.05
            );
            tl.to(
                yearRef.current,
                { opacity: 1, duration: 0.4, ease: "power2.out" },
                2.1
            );

            /* ─── BEAT 6 (2.4 – 2.8s): Breathing hero moment ────── */
            tl.to(
                contentRef.current,
                { scale: 1.02, duration: 0.2, ease: "power2.out" },
                2.4
            );
            tl.to(
                contentRef.current,
                { scale: 1, duration: 0.2, ease: "power2.in" },
                2.6
            );

            /* ─── BEAT 7 (2.8 – 3.8s): Curtain wipe exit ──────── */
            tl.to(
                overlayRef.current,
                {
                    yPercent: -100,
                    scale: 0.96,
                    duration: 1.0,
                    ease: "power4.inOut",
                },
                2.8
            );
        });

        return () => {
            ctx.revert();
            document.body.style.overflow = "";
        };
    }, [onComplete]);

    /* ── Render ────────────────────────────────────────────────────── */
    return (
        <>
            <style
                dangerouslySetInnerHTML={{
                    __html: `
            @media (max-width: 768px) {
              .ls-apex { font-size: 42px !important; letter-spacing: 0.3em !important; }
              .ls-horologie { font-size: 20px !important; letter-spacing: 0.4em !important; }
              .ls-tagline { font-size: 9px !important; }
            }
          `,
                }}
            />
            <div ref={overlayRef} style={styles.overlay}>
                <div ref={contentRef} style={styles.content}>
                    {/* Gold vertical hairline */}
                    <div ref={lineRef} style={styles.line} />

                    {/* Brand text */}
                    <span ref={apexRef} className="ls-apex" style={styles.apex}>
                        APEX
                    </span>
                    <span
                        ref={horologieRef}
                        className="ls-horologie"
                        style={styles.horologie}
                    >
                        HOROLOGIE
                    </span>

                    {/* Accents */}
                    <span ref={yearRef} style={styles.year}>
                        EST. 1879
                    </span>
                    <span
                        ref={taglineRef}
                        className="ls-tagline"
                        style={styles.tagline}
                    >
                        Maîtres Horlogers depuis 1879
                    </span>
                </div>
            </div>
        </>
    );
}

/* ═══════════════════════════════════════════════════════════════════
   Inline styles
   ═══════════════════════════════════════════════════════════════════ */
const styles = {
    overlay: {
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        backgroundColor: "#0a0a0a",
        zIndex: 9999,
        overflow: "hidden",
        willChange: "transform",
    },
    content: {
        position: "relative",
        width: "100%",
        height: "100%",
        willChange: "transform",
    },
    line: {
        position: "absolute",
        top: "50%",
        left: "50%",
        width: 1,
        height: 0,
        backgroundColor: "#D4AF37",
        boxShadow: "0 0 8px #D4AF37, 0 0 20px rgba(212,175,55,0.3)",
        willChange: "transform, width, height",
    },
    apex: {
        position: "absolute",
        top: "50%",
        left: "50%",
        fontFamily: 'var(--font-playfair), "Playfair Display", Georgia, serif',
        fontSize: 64,
        fontWeight: 300,
        color: "#FFFFFF",
        letterSpacing: "0.4em",
        lineHeight: 1,
        whiteSpace: "nowrap",
        willChange: "transform, opacity",
        userSelect: "none",
    },
    horologie: {
        position: "absolute",
        top: "50%",
        left: "50%",
        fontFamily: 'var(--font-playfair), "Playfair Display", Georgia, serif',
        fontSize: 28,
        fontWeight: 300,
        color: "#FFFFFF",
        letterSpacing: "0.5em",
        lineHeight: 1,
        whiteSpace: "nowrap",
        willChange: "transform, opacity",
        userSelect: "none",
    },
    tagline: {
        position: "absolute",
        top: "50%",
        left: "50%",
        marginTop: 62,
        fontFamily: 'var(--font-inter), "Inter", system-ui, sans-serif',
        fontSize: 11,
        fontWeight: 300,
        color: "#888888",
        letterSpacing: "0.3em",
        whiteSpace: "nowrap",
        userSelect: "none",
    },
    year: {
        position: "absolute",
        top: "50%",
        left: "50%",
        marginTop: -52,
        fontFamily: 'var(--font-inter), "Inter", system-ui, sans-serif',
        fontSize: 9,
        fontWeight: 400,
        color: "#D4AF37",
        letterSpacing: "0.5em",
        whiteSpace: "nowrap",
        userSelect: "none",
    },
};
