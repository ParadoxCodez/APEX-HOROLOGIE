"use client";

import { useEffect, useRef, useState } from "react";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { gsap, ScrollTrigger } from "../lib/gsap";

export default function ScrollProgress() {
    const progressRef = useRef(null);
    const dotRef = useRef(null);
    const tooltipRef = useRef(null);
    const containerRef = useRef(null);
    const [isVisible, setIsVisible] = useState(false); // Hidden initially
    const [tickPositions, setTickPositions] = useState([]);

    // ── Visibility Logic (Load + Modal) ────────────────────────────────
    useEffect(() => {
        // Fade in after initial load delay
        const timer = setTimeout(() => setIsVisible(true), 2000);

        const onModalOpen = () => setIsVisible(false);
        const onModalClose = () => setIsVisible(true);

        window.addEventListener("modalOpen", onModalOpen);
        window.addEventListener("modalClose", onModalClose);

        return () => {
            clearTimeout(timer);
            window.removeEventListener("modalOpen", onModalOpen);
            window.removeEventListener("modalClose", onModalClose);
        };
    }, []);

    // ── Update opacity based on visibility state ──────────────────────
    useEffect(() => {
        if (containerRef.current) {
            gsap.to(containerRef.current, {
                opacity: isVisible ? 1 : 0,
                duration: 0.8,
                ease: "power2.inOut"
            });
        }
    }, [isVisible]);

    // ── Section Ticks Calculation ─────────────────────────────────────
    useEffect(() => {
        // Wait for page to likely be fully rendered
        const timer = setTimeout(() => {
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            if (docHeight <= 0) return;

            // Attempt to find major sections. 
            // Note: In a real app, ids should be present on sections.
            // If they don't exist, this just renders 0 ticks.
            const ids = ["heritage", "collection", "contact", "footer"];
            const newTicks = [];

            ids.forEach(id => {
                const el = document.getElementById(id);
                if (el) {
                    const pos = el.offsetTop / docHeight;
                    if (pos > 0 && pos < 1) { // Only if strictly inside scroll area
                        newTicks.push(pos);
                    }
                }
            });
            setTickPositions(newTicks);
        }, 1000); // 1s delay to ensure layout

        return () => clearTimeout(timer);
    }, []);

    // ── Main Scroll Logic ─────────────────────────────────────────────
    useEffect(() => {
        if (!progressRef.current || !dotRef.current) return;

        let scrollTimeout;

        const ctx = gsap.context(() => {
            ScrollTrigger.create({
                trigger: document.body,
                start: "top top",
                end: "bottom bottom",
                scrub: 0.1, // Very slight smoothing for precision feel
                onUpdate: (self) => {
                    const progress = self.progress;
                    const winWidth = window.innerWidth;

                    // 1. Update Bar Width
                    gsap.set(progressRef.current, {
                        scaleX: progress,
                        transformOrigin: "left center"
                    });

                    // 2. Update Dot Position
                    // Subtract slight offset (3px) so dot centers on the edge
                    const dotX = (winWidth * progress) - 3;
                    gsap.set(dotRef.current, { x: dotX });

                    // 3. Update Tooltip
                    if (tooltipRef.current) {
                        // Tooltip follows dot but stays 8px below
                        gsap.set(tooltipRef.current, { x: dotX + 8 });
                        tooltipRef.current.innerText = `${Math.round(progress * 100)}%`;

                        // Show tooltip while scrolling
                        gsap.to(tooltipRef.current, { opacity: 1, duration: 0.2, overwrite: true });

                        // Hide after stop
                        clearTimeout(scrollTimeout);
                        scrollTimeout = setTimeout(() => {
                            gsap.to(tooltipRef.current, { opacity: 0, duration: 0.5 });
                        }, 1000);
                    }

                    // 4. Fade out entire bar near 100%
                    // Elegant exit when reaching footer bottom
                    if (progress > 0.99) {
                        gsap.to(containerRef.current, { opacity: 0, duration: 0.3, overwrite: true });
                    } else if (isVisible) {
                        // Ensure it's visible if we scroll back up and modal isn't open
                        gsap.to(containerRef.current, { opacity: 1, duration: 0.3, overwrite: true });
                    }
                }
            });
        });

        return () => {
            ctx.revert();
            clearTimeout(scrollTimeout);
        };
    }, [isVisible]);

    return (
        <div ref={containerRef} className="fixed top-0 left-0 w-full z-[9998] pointer-events-none opacity-0">
            {/* Background Track */}
            <div className="absolute top-0 left-0 w-full h-[1.5px] bg-white/[0.04] z-[9997]" />

            {/* Section Ticks */}
            {tickPositions.map((pos, i) => (
                <div
                    key={i}
                    className="absolute top-0 h-[6px] w-[1px] bg-[#D4AF37]/40 z-[9997] -translate-y-[2px]"
                    style={{ left: `${pos * 100}%` }}
                />
            ))}

            {/* Progress Line */}
            <div
                ref={progressRef}
                className="absolute top-0 left-0 w-full h-[1.5px] z-[9998] origin-left scale-x-0 will-change-transform"
                style={{
                    background: "linear-gradient(to right, rgba(212,175,55,0.6), rgba(212,175,55,1.0), rgba(255,235,150,0.9))",
                    boxShadow: "0 0 6px rgba(212,175,55,0.8), 0 0 12px rgba(212,175,55,0.4), 0 0 20px rgba(212,175,55,0.2)"
                }}
            />

            {/* Glowing Dot */}
            <div
                ref={dotRef}
                className="absolute top-[-2.25px] left-0 w-[6px] h-[6px] rounded-full bg-[#D4AF37] z-[9999] shadow-[0_0_8px_rgba(212,175,55,1),0_0_16px_rgba(212,175,55,0.6)] will-change-transform"
            />

            {/* Percentage Tooltip */}
            <div
                ref={tooltipRef}
                className="absolute top-[12px] left-0 text-[10px] font-sans text-[#D4AF37]/80 tracking-widest z-[9999] opacity-0 font-medium will-change-transform pointer-events-none"
            >
                0%
            </div>
        </div>
    );
}
