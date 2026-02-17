"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import soundEngine from "../lib/soundEngine";

/* ═══════════════════════════════════════════════════════════════════
   MagneticButton — Premium tactile interaction
   ─────────────────────────────────────────────────────────────────
   Adds a magnetic pull effect to buttons. The button moves towards
   the cursor when it enters a defined radius, then snaps back
   elastically on exit.
   
   Props:
   - children: standard React content
   - className: styling for the button itself
   - onClick: click handler
   - strength: pull intensity (default 0.3)
   - radius: activation distance in px (default 80)
   ═══════════════════════════════════════════════════════════════════ */

export default function MagneticButton({
    as: Component = "button",
    children,
    className = "",
    onClick,
    strength = 0.3,
    radius = 80,
    ...props
}) {
    const wrapperRef = useRef(null);
    const buttonRef = useRef(null);

    useEffect(() => {
        // Disable on touch devices
        if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) return;

        const wrapper = wrapperRef.current;
        const button = buttonRef.current;
        // ... (keep existing effect logic) ...
        if (!wrapper || !button) return;

        const handleMouseMove = (e) => {
            const rect = wrapper.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            const distX = e.clientX - centerX;
            const distY = e.clientY - centerY;

            const moveX = distX * strength;
            const moveY = distY * strength;

            gsap.to(button, {
                x: moveX,
                y: moveY,
                duration: 0.3,
                ease: "power2.out",
                overwrite: "auto",
            });
        };

        const handleMouseLeave = () => {
            gsap.to(button, {
                x: 0,
                y: 0,
                duration: 0.7,
                ease: "elastic.out(1, 0.4)",
                overwrite: "auto",
            });
        };

        const handleMouseEnter = () => {
            soundEngine.playHover();
        };

        wrapper.addEventListener("mousemove", handleMouseMove);
        wrapper.addEventListener("mouseleave", handleMouseLeave);
        wrapper.addEventListener("mouseenter", handleMouseEnter);

        return () => {
            wrapper.removeEventListener("mousemove", handleMouseMove);
            wrapper.removeEventListener("mouseleave", handleMouseLeave);
            wrapper.removeEventListener("mouseenter", handleMouseEnter);
        };
    }, [strength, radius]);

    // Wrapper style: extra padding to catch cursor early
    const pad = 20;

    return (
        <div
            ref={wrapperRef}
            style={{
                display: "inline-block",
                padding: `${pad}px`,
                margin: `-${pad}px`,
                pointerEvents: "auto",
            }}
        >
            <Component
                ref={buttonRef}
                className={`magnetic-btn ${className}`}
                onClick={(e) => {
                    soundEngine.playClick();
                    if (onClick) onClick(e);
                }}
                {...props}
                style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", position: "relative" }}
            >
                {children}
            </Component>
        </div>
    );
}
