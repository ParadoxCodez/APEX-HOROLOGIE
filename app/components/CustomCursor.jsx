"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

/* ═══════════════════════════════════════════════════════════════════
   CustomCursor — Precision Swiss instrument cursor
   ─────────────────────────────────────────────────────────────────
   Replaces default cursor with a gold crosshair and ring.
   Features:
   - Instant follow for crosshair (0 lag)
   - Smooth follow for outer ring
   - Interactive hover states (expand, rotate, label)
   - Watch specific state ("DISCOVER")
   - Click ripple effect
   - Hidden on touch devices
   ═══════════════════════════════════════════════════════════════════ */

export default function CustomCursor() {
    const [isTouch, setIsTouch] = useState(false);
    const [isActive, setIsActive] = useState(false); // Mouse entering viewport

    // Refs for all cursor elements
    // Refs for all cursor elements
    const cursorRef = useRef(null); // Container
    const dotRef = useRef(null);
    const lineLeftRef = useRef(null);
    const lineRightRef = useRef(null);
    const lineTopRef = useRef(null);
    const lineBottomRef = useRef(null);
    const ringRef = useRef(null);
    const labelRef = useRef(null);

    useEffect(() => {
        // Check for touch device
        if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) {
            setIsTouch(true);
            return;
        }

        // Debounce helper
        const debounce = (fn, delay) => {
            let timer;
            return (...args) => {
                clearTimeout(timer);
                timer = setTimeout(() => fn(...args), delay);
            };
        };

        const onMouseMove = (e) => {
            const { clientX: x, clientY: y } = e;

            // Show cursor if hidden
            if (!isActive) setIsActive(true);

            // Instant follow for crosshair center
            gsap.set(dotRef.current, { x, y });
            gsap.set(lineLeftRef.current, { x: x - 4, y });
            gsap.set(lineRightRef.current, { x: x + 4, y });
            gsap.set(lineTopRef.current, { x, y: y - 4 });
            gsap.set(lineBottomRef.current, { x, y: y + 4 });

            // Label follows
            gsap.set(labelRef.current, { x: x + 24, y: y - 8 });

            // Smooth follow for outer ring
            gsap.to(ringRef.current, {
                x,
                y,
                duration: 0.15,
                ease: "power2.out",
                overwrite: "auto",
            });
        };

        const onMouseDown = () => {
            gsap.to([ringRef.current, dotRef.current], {
                scale: 0.8,
                duration: 0.1,
                ease: "power2.out",
                overwrite: "auto",
            });
        };

        const onMouseUp = () => {
            gsap.to([ringRef.current, dotRef.current], {
                scale: 1,
                duration: 0.3,
                ease: "elastic.out(1, 0.5)",
                overwrite: "auto",
            });
            // Ripple effect
            const ripple = document.createElement("div");
            ripple.className = "cc-ripple";
            const x = gsap.getProperty(ringRef.current, "x");
            const y = gsap.getProperty(ringRef.current, "y");
            gsap.set(ripple, { x, y });
            cursorRef.current?.appendChild(ripple);

            gsap.to(ripple, {
                scale: 2.5,
                opacity: 0,
                duration: 0.5,
                ease: "power2.out",
                onComplete: () => ripple.remove(),
            });
        };

        // Debounced hover state handler
        const handleHoverState = debounce((target) => {
            if (!target) return;

            const isWatch = target.closest('[data-cursor="watch"]');
            const isInteractive =
                target.closest("a") ||
                target.closest("button") ||
                target.closest('[data-cursor="interactive"]') ||
                target.tagName === "INPUT" ||
                target.tagName === "TEXTAREA" ||
                target.tagName === "SELECT";

            // Refs
            const lines = [
                lineLeftRef.current,
                lineRightRef.current,
                lineTopRef.current,
                lineBottomRef.current
            ];

            if (isWatch) {
                // STATE: WATCH
                gsap.to(ringRef.current, {
                    width: 70, height: 70,
                    borderColor: "#D4AF37",
                    opacity: 1,
                    duration: 0.3,
                    overwrite: "auto"
                });
                gsap.to(lines, { rotation: 45, duration: 0.3, overwrite: "auto" });

                // Lines extend differently?
                // Left/Right width: 30, Top/Bottom height: 30
                gsap.to([lineLeftRef.current, lineRightRef.current], { width: 30, duration: 0.3 });
                gsap.to([lineTopRef.current, lineBottomRef.current], { height: 30, duration: 0.3 });

                // Label
                const label = labelRef.current;
                label.textContent = "DISCOVER";
                label.style.fontFamily = 'var(--font-playfair), "Playfair Display", serif';
                label.style.fontStyle = "italic";
                label.style.color = "#D4AF37";
                gsap.to(label, { opacity: 1, duration: 0.3, overwrite: "auto" });

            } else if (isInteractive) {
                // STATE: INTERACTIVE
                gsap.to(ringRef.current, {
                    width: 56, height: 56,
                    borderColor: "rgba(212, 175, 55, 0.5)",
                    opacity: 1,
                    duration: 0.3,
                    overwrite: "auto"
                });
                gsap.to(lines, { rotation: 45, duration: 0.3, overwrite: "auto" });

                gsap.to([lineLeftRef.current, lineRightRef.current], { width: 12, duration: 0.3 });
                gsap.to([lineTopRef.current, lineBottomRef.current], { height: 12, duration: 0.3 });

                // Label
                const label = labelRef.current;
                label.textContent = "EXPLORE";
                label.style.fontFamily = 'var(--font-inter), "Inter", sans-serif';
                label.style.fontStyle = "normal";
                label.style.color = "#ffffff";
                gsap.to(label, { opacity: 1, duration: 0.3, overwrite: "auto" });

            } else {
                // STATE: DEFAULT
                gsap.to(ringRef.current, {
                    width: 32, height: 32,
                    borderColor: "rgba(212, 175, 55, 0.3)",
                    opacity: 0.6,
                    duration: 0.3,
                    overwrite: "auto"
                });
                gsap.to(lines, { rotation: 0, duration: 0.3, overwrite: "auto" });

                gsap.to([lineLeftRef.current, lineRightRef.current], { width: 20, duration: 0.3 });
                gsap.to([lineTopRef.current, lineBottomRef.current], { height: 20, duration: 0.3 });

                gsap.to(labelRef.current, { opacity: 0, duration: 0.3, overwrite: "auto" });
            }
        }, 50);

        const onMouseOver = (e) => {
            handleHoverState(e.target);
        };

        window.addEventListener("mousemove", onMouseMove);
        window.addEventListener("mousedown", onMouseDown);
        window.addEventListener("mouseup", onMouseUp);
        document.addEventListener("mouseover", onMouseOver);

        const onMouseEnter = () => setIsActive(true);
        const onMouseLeave = () => setIsActive(false);
        document.addEventListener("mouseenter", onMouseEnter);
        document.addEventListener("mouseleave", onMouseLeave);

        return () => {
            window.removeEventListener("mousemove", onMouseMove);
            window.removeEventListener("mousedown", onMouseDown);
            window.removeEventListener("mouseup", onMouseUp);
            document.removeEventListener("mouseover", onMouseOver);
            document.removeEventListener("mouseenter", onMouseEnter);
            document.removeEventListener("mouseleave", onMouseLeave);
        };
    }, [isActive]); // Re-run if active state logic needs it? No, keep deps minimal.

    if (isTouch) return null;

    return (
        <>
            <style dangerouslySetInnerHTML={{ __html: CURSOR_CSS }} />

            {/* Container */}
            <div
                ref={cursorRef}
                className="cc-container"
                style={{ opacity: isActive ? 1 : 0 }}
            >
                {/* Center Dot */}
                <div ref={dotRef} className="cc-dot" />

                {/* Crosshair Lines */}
                <div ref={lineLeftRef} className="cc-line cc-line-h cc-left" />
                <div ref={lineRightRef} className="cc-line cc-line-h cc-right" />
                <div ref={lineTopRef} className="cc-line cc-line-v cc-top" />
                <div ref={lineBottomRef} className="cc-line cc-line-v cc-bottom" />

                {/* Outer Ring */}
                <div ref={ringRef} className="cc-ring" />

                {/* Text Label */}
                <div ref={labelRef} className="cc-label" />
            </div>
        </>
    );
}

/* ═══════════════════════════════════════════════════════════════════
   CSS
   ═══════════════════════════════════════════════════════════════════ */
const CURSOR_CSS = `
.cc-container {
  position: fixed;
  top: 0; left: 0;
  width: 100vw; height: 100vh;
  pointer-events: none;
  z-index: 99999;
  mix-blend-mode: difference; /* Optional: ensures visibility on light/dark */
  transition: opacity 0.3s ease;
}

.cc-dot {
  position: fixed;
  top: 0; left: 0;
  width: 4px; height: 4px;
  background: #D4AF37;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  will-change: transform;
}

.cc-line {
  position: fixed;
  top: 0; left: 0;
  background: #D4AF37;
  will-change: transform, width, height;
}

.cc-line-h { height: 0.5px; width: 20px; }
.cc-line-v { width: 0.5px; height: 20px; }

/* 
   Transform Origins:
   Left Line: right center -> extends left
   Right Line: left center -> extends right
   Top Line: bottom center -> extends up
   Bottom Line: top center -> extends down
*/
.cc-left { transform-origin: right center; transform: translate(-100%, -50%); }
.cc-right { transform-origin: left center; transform: translate(0%, -50%); }
.cc-top { transform-origin: bottom center; transform: translate(-50%, -100%); }
.cc-bottom { transform-origin: top center; transform: translate(-50%, 0%); }

.cc-ring {
  position: fixed;
  top: 0; left: 0;
  width: 32px; height: 32px;
  border: 0.5px solid rgba(212, 175, 55, 0.3);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  will-change: transform, width, height;
}

.cc-label {
  position: fixed;
  top: 0; left: 0;
  font-family: var(--font-inter), 'Inter', sans-serif;
  font-size: 9px;
  color: #fff;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  will-change: transform, opacity;
  text-transform: uppercase;
}

.cc-ripple {
  position: fixed;
  top: 0; left: 0;
  width: 32px; height: 32px;
  border: 1px solid #D4AF37;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}
`;
