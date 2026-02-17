"use client";

import { useEffect, useRef } from "react";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { gsap, ScrollTrigger } from "../lib/gsap";

export default function StatCounter({ value, suffix = "", label, description, duration = 2.5, delay = 0 }) {
    const containerRef = useRef(null);
    const numberRef = useRef(null);
    const labelLineRef = useRef(null);
    const labelRef = useRef(null);
    const descRef = useRef(null);
    const hasAnimated = useRef(false);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;

        ScrollTrigger.create({
            trigger: el,
            start: "top 85%",
            once: true,
            onEnter: () => {
                if (hasAnimated.current) return;
                hasAnimated.current = true;

                // 1. Animate Counter
                const counter = { val: 0 };
                gsap.to(counter, {
                    val: value,
                    duration: duration,
                    delay: delay,
                    ease: "power2.out",
                    onUpdate: () => {
                        // Mechanical Jitter Logic
                        // Occasionally add a small jitter to the current value during transit
                        // to simulate mechanical gears catching slightly.
                        let current = counter.val;
                        // Add tiny jitter if not complete (95% progress)
                        if (current / value < 0.95 && Math.random() > 0.7) {
                            current += Math.random() < 0.5 ? 0.5 : -0.5;
                        }

                        if (numberRef.current) {
                            numberRef.current.innerText =
                                Math.round(current).toLocaleString() + suffix;
                        }
                    },
                    onComplete: () => {
                        // Ensure final value is exact
                        if (numberRef.current) {
                            numberRef.current.innerText = value.toLocaleString() + suffix;

                            // Flash Gold on Completion
                            gsap.fromTo(numberRef.current,
                                { color: "#D4AF37", textShadow: "0 0 20px rgba(212,175,55,0.6)" },
                                {
                                    color: "#FFFFFF",
                                    textShadow: "none",
                                    duration: 0.8,
                                    ease: "power2.out"
                                }
                            );
                        }
                    }
                });

                // 2. Animate Label Line
                gsap.fromTo(labelLineRef.current,
                    { width: 0, opacity: 0 },
                    {
                        width: "30px", opacity: 1,
                        duration: 0.8,
                        delay: delay + 0.3,
                        ease: "power2.out"
                    }
                );

                // 3. Fade In Label
                gsap.fromTo(labelRef.current,
                    { opacity: 0, y: 10 },
                    {
                        opacity: 1, y: 0,
                        duration: 0.8,
                        delay: delay + 0.4,
                        ease: "power2.out"
                    }
                );

                // 4. Fade In Description
                gsap.fromTo(descRef.current,
                    { opacity: 0, y: 10 },
                    {
                        opacity: 1, y: 0,
                        duration: 0.8,
                        delay: delay + 0.6,
                        ease: "power2.out"
                    }
                );

            }
        });

        return () => {
            // Cleanup not strictly necessary for once:true ScrollTriggers but good practice
        };
    }, [value, suffix, duration, delay]);

    return (
        <div ref={containerRef} className="flex flex-col items-center text-center sm:items-start sm:text-left">
            {/* Number Display */}
            <div
                ref={numberRef}
                className="font-serif text-[#FFFFFF] leading-none tracking-tight tabular-nums"
                style={{ fontSize: "clamp(52px, 6vw, 84px)", fontWeight: 300, color: "rgba(255,255,255,0.4)" }} // Initial dimmed state
            >
                0{suffix}
            </div>

            {/* Gold Accent Line */}
            <div
                ref={labelLineRef}
                className="h-[1px] bg-[#D4AF37] my-4 opacity-0"
                style={{ width: 0 }}
            />

            {/* Label */}
            <div
                ref={labelRef}
                className="font-sans text-[10px] tracking-[0.3em] uppercase text-white/50 mb-2 opacity-0 transform translate-y-2"
            >
                {label}
            </div>

            {/* Description */}
            <p
                ref={descRef}
                className="font-sans text-[12px] font-light text-white/30 leading-relaxed max-w-[200px] opacity-0 transform translate-y-2"
            >
                {description}
            </p>
        </div>
    );
}
