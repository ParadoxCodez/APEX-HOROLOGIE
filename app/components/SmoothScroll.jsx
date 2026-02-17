"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "../lib/gsap";

export default function SmoothScroll({ children }) {
    const lenisRef = useRef(null);

    useEffect(() => {
        // ── Initialize Lenis ────────────────────────────────────────────
        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            orientation: "vertical",
            gestureOrientation: "vertical",
            smoothWheel: true,
            touchMultiplier: 2,
            infinite: false,
        });

        lenisRef.current = lenis;

        // ── Sync Lenis → GSAP ScrollTrigger ─────────────────────────────
        // Every time Lenis scrolls, tell ScrollTrigger to recalculate
        lenis.on("scroll", ScrollTrigger.update);

        // ── Connect GSAP ticker to Lenis ────────────────────────────────
        // This ensures Lenis runs on GSAP's optimized rAF loop (synced timing)
        gsap.ticker.add((time) => {
            lenis.raf(time * 1000); // GSAP ticker uses seconds, Lenis expects ms
        });

        // Disable Lenis's own internal rAF since GSAP is driving it
        gsap.ticker.lagSmoothing(0);

        // ── Cleanup ─────────────────────────────────────────────────────
        return () => {
            lenis.destroy();
            lenisRef.current = null;
        };
    }, []);

    return <>{children}</>;
}
