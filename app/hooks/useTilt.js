"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";

/* ═══════════════════════════════════════════════════════════════════
   useTilt — Premium 3D tilt effect hook
   ─────────────────────────────────────────────────────────────────
   Calculates mouse position relative to element center and applies
   rotateX/rotateY transforms. Includes glare effect.
   Performance optimized with requestAnimationFrame.
   ═══════════════════════════════════════════════════════════════════ */

const useTilt = (options = {}) => {
    const {
        maxTilt = 10, // Maximum tilt degrees
        glareOpacity = 0.15, // Maximum glare opacity
        scale = 1.03, // Scale on hover
        speed = 0.5, // Animation speed
        perspective = 1000, // CSS perspective value
    } = options;

    const cardRef = useRef(null);
    const glareRef = useRef(null);

    useEffect(() => {
        const card = cardRef.current;
        if (!card) return;

        // Disable on touch devices
        if (window.matchMedia("(pointer: coarse)").matches) return;

        let rafId;

        const handleMouseMove = (e) => {
            // Throttle via RAF
            if (rafId) cancelAnimationFrame(rafId);

            rafId = requestAnimationFrame(() => {
                const rect = card.getBoundingClientRect();

                // Get cursor position relative to card center
                const centerX = rect.left + rect.width / 2;
                const centerY = rect.top + rect.height / 2;
                const mouseX = e.clientX - centerX;
                const mouseY = e.clientY - centerY;

                // Calculate tilt angles
                // Mouse right of center = tilt right (positive rotateY)
                // Mouse above center = tilt up (negative rotateX)
                const rotateY = (mouseX / (rect.width / 2)) * maxTilt;
                const rotateX = -(mouseY / (rect.height / 2)) * maxTilt;

                // Calculate glare position (0-100%)
                const glareX = ((e.clientX - rect.left) / rect.width) * 100;
                const glareY = ((e.clientY - rect.top) / rect.height) * 100;

                // Apply tilt with GSAP
                gsap.to(card, {
                    rotateX: rotateX,
                    rotateY: rotateY,
                    scale: scale,
                    duration: speed,
                    ease: "power2.out",
                    transformPerspective: perspective,
                    transformOrigin: "center center",
                    overwrite: "auto",
                });

                // Move glare element
                if (glareRef.current) {
                    gsap.to(glareRef.current, {
                        opacity: glareOpacity,
                        background: `radial-gradient(circle at ${glareX}% ${glareY}%, 
              rgba(255,255,255,0.15) 0%, 
              transparent 60%)`,
                        duration: 0.3,
                        overwrite: "auto",
                        pointerEvents: "none",
                    });
                }
            });
        };

        const handleMouseEnter = () => {
            // Lift card with shadow
            gsap.to(card, {
                z: 20,
                boxShadow: "0 20px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(212,175,55,0.1)",
                duration: 0.4,
                ease: "power2.out",
            });

            // Show glare
            if (glareRef.current) {
                gsap.to(glareRef.current, {
                    opacity: glareOpacity,
                    duration: 0.3,
                });
            }
        };

        const handleMouseLeave = () => {
            if (rafId) cancelAnimationFrame(rafId);

            // Reset all transforms
            gsap.to(card, {
                rotateX: 0,
                rotateY: 0,
                scale: 1,
                z: 0,
                boxShadow: "none", // Or reset to base shadow if needed
                duration: 0.7,
                ease: "power3.out",
                overwrite: "auto",
            });

            // Hide glare
            if (glareRef.current) {
                gsap.to(glareRef.current, {
                    opacity: 0,
                    duration: 0.4,
                });
            }
        };

        card.addEventListener("mousemove", handleMouseMove);
        card.addEventListener("mouseenter", handleMouseEnter);
        card.addEventListener("mouseleave", handleMouseLeave);

        return () => {
            card.removeEventListener("mousemove", handleMouseMove);
            card.removeEventListener("mouseenter", handleMouseEnter);
            card.removeEventListener("mouseleave", handleMouseLeave);
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, [maxTilt, glareOpacity, scale, speed, perspective]);

    return { cardRef, glareRef };
};

export default useTilt;
