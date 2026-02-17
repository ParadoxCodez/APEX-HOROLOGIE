"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "../lib/gsap";
import { useScrollParallax } from "../hooks/useParallax";
import StatCounter from "./StatCounter";

export default function BrandStory() {
    const sectionRef = useRef(null);
    const textRef = useRef(null);
    const dividerRef = useRef(null);
    const widthDividerRef = useRef(null);
    const imageCursorRef = useRef(null);
    const statsContainerRef = useRef(null);
    const imageContainerRef = useRef(null);

    // Parallax Refs - refined speeds
    const imageScrollRef = useScrollParallax(0.15);
    const textParallaxRef = useScrollParallax(0.05);

    useEffect(() => {
        const ctx = gsap.context(() => {
            // ── Text content fade-in from left ──────────────────────
            gsap.fromTo(
                textRef.current,
                { opacity: 0, x: -60 },
                {
                    opacity: 1,
                    x: 0,
                    duration: 1.2,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: "top 75%",
                        end: "top 25%",
                        toggleActions: "play none none reverse",
                    },
                }
            );

            // ── Decorative divider line grow ────────────────────────
            gsap.fromTo(
                dividerRef.current,
                { scaleX: 0 },
                {
                    scaleX: 1,
                    duration: 1,
                    ease: "power2.inOut",
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: "top 65%",
                        toggleActions: "play none none reverse",
                    },
                }
            );

            // ── Animate Vertical Dividers in Stats ────────────────
            const divs = statsContainerRef.current?.querySelectorAll('.stat-divider');
            if (divs?.length) {
                gsap.fromTo(divs,
                    { scaleY: 0, opacity: 0 },
                    {
                        scaleY: 1, opacity: 1,
                        duration: 1.0,
                        stagger: 0.2,
                        ease: "power2.inOut",
                        scrollTrigger: {
                            trigger: statsContainerRef.current,
                            start: "top 85%",
                        }
                    }
                )
            }

            // ── Stats Container Entrance ────────────────────────
            // The individual stats animate themselves (StatCounter), 
            // but we can animate the container entrance too.
            gsap.fromTo(statsContainerRef.current,
                { opacity: 0, y: 30 },
                {
                    opacity: 1, y: 0,
                    duration: 1.0,
                    ease: "power2.out",
                    scrollTrigger: {
                        trigger: statsContainerRef.current,
                        start: "top 90%"
                    }
                }
            );

            // ── Full Width Divider Line ────────────────────────
            if (widthDividerRef.current) {
                gsap.fromTo(widthDividerRef.current,
                    { scaleX: 0 },
                    {
                        scaleX: 1,
                        duration: 1.5,
                        ease: "power3.inOut",
                        scrollTrigger: {
                            trigger: statsContainerRef.current,
                            start: "top 90%"
                        }
                    }
                );
            }

        }, sectionRef);

        return () => ctx.revert();
    }, []);

    // ── Image Cursor Parallax Logic ────────────────────────────────────
    useEffect(() => {
        // Disable on touch
        if (typeof window !== "undefined" && window.matchMedia('(pointer: coarse)').matches) return;

        // Use the container logic to move the image slightly based on cursor
        const container = imageContainerRef.current;
        const target = imageCursorRef.current;

        if (!container || !target) return;

        let rafId;

        const handleMouseMove = (e) => {
            const rect = container.getBoundingClientRect();
            // Calculate mouse position relative to image center
            const xVal = (e.clientX - rect.left) / rect.width - 0.5;
            const yVal = (e.clientY - rect.top) / rect.height - 0.5;

            // Only animate if mouse is near/over image for performance
            // (or we can do global if desired, but local is often cleaner)

            // Using global window mapping for smoother 'look at' feel
            const xPercent = (e.clientX / window.innerWidth - 0.5);
            const yPercent = (e.clientY / window.innerHeight - 0.5);

            gsap.to(target, {
                x: xPercent * 20, // Move image opposite or with cursor
                y: yPercent * 20,
                duration: 1.5,
                ease: "power2.out",
                overwrite: "auto"
            });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, []);

    return (
        <section
            id="heritage"
            ref={sectionRef}
            className="relative min-h-screen bg-[#0a0a0a] overflow-hidden py-24 md:py-32 lg:py-40"
        >
            <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16">
                {/* ── Split layout ─────────────────────────────────── */}
                <div className="flex flex-col lg:flex-row items-start gap-16 lg:gap-24">

                    {/* ── Left: Text content ─────────────────────────── */}
                    <div ref={textParallaxRef} className="w-full lg:w-5/12 relative z-10">
                        <div ref={textRef} className="opacity-0">
                            {/* Category label */}
                            <div className="origin-left">
                                <p className="text-xs tracking-[0.4em] uppercase text-[#D4AF37] mb-6 flex items-center gap-4">
                                    <span className="w-8 h-[1px] bg-[#D4AF37]/50"></span>
                                    Our Heritage
                                </p>
                            </div>

                            {/* Heading */}
                            <h2 className="font-playfair text-4xl sm:text-5xl md:text-6xl text-white font-normal tracking-wide leading-[1.1] mb-8">
                                Swiss Precision
                                <br />
                                <span className="text-white/40 italic">Since 1879</span>
                            </h2>

                            {/* Decorative divider */}
                            <div
                                ref={dividerRef}
                                className="w-24 h-[1px] bg-white/20 mb-10 origin-left"
                            />

                            {/* Body text */}
                            <div className="space-y-6 mb-16">
                                <p className="text-white/60 text-sm sm:text-base leading-[1.9] font-light max-w-lg">
                                    For nearly a century and a half, APEX HOROLOGIE has stood at the
                                    intersection of art and engineering. Each timepiece begins as a
                                    vision — sketched by hand, refined through decades of inherited
                                    knowledge, and brought to life in our ateliers nestled in the
                                    Vallée de Joux.
                                </p>
                                <p className="text-white/40 text-sm sm:text-base leading-[1.9] font-light max-w-lg">
                                    Our master watchmakers dedicate over 280 hours to a single
                                    movement, hand-finishing every bridge, polishing every jewel, and
                                    adjusting every spring with an unwavering devotion to perfection.
                                    The result is not merely a watch — it is a statement of time
                                    itself, distilled into metal and sapphire.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* ── Right: Workshop image with parallax ────────── */}
                    <div className="w-full lg:w-7/12 relative mt-8 lg:mt-0">
                        <div ref={imageContainerRef} className="relative aspect-[4/5] lg:aspect-[16/10] overflow-hidden rounded-sm w-full">
                            {/* Parallax wrapper — image moves inside the clipped container */}
                            <div
                                ref={imageScrollRef}
                                className="absolute inset-[-15%] will-change-transform"
                            >
                                {/* Inner wrapper for cursor parallax */}
                                <div ref={imageCursorRef} className="relative w-full h-full will-change-transform scale-110">
                                    <Image
                                        src="https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?q=80&w=1600&auto=format&fit=crop"
                                        alt="Master watchmaker at work in the APEX HOROLOGIE atelier"
                                        fill
                                        sizes="(max-width: 1024px) 100vw, 60vw"
                                        className="object-cover opacity-80"
                                        priority={false}
                                    />
                                </div>
                            </div>

                            {/* Subtle overlay gradient */}
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent pointer-events-none z-10 opacity-80" />
                            <div className="absolute inset-0 bg-gradient-to-l from-[#0a0a0a]/40 via-transparent to-transparent pointer-events-none z-10" />

                            {/* Corner accent lines */}
                            <div className="absolute top-6 left-6 w-12 h-12 border-t border-l border-[#D4AF37]/30 z-10" />
                            <div className="absolute bottom-6 right-6 w-12 h-12 border-b border-r border-[#D4AF37]/30 z-10" />
                        </div>
                    </div>
                </div>

                {/* ── Stats Section (New Implementation) ────────────────── */}
                <div className="mt-20 lg:mt-32 relative">
                    {/* Top Divider */}
                    <div ref={widthDividerRef} className="w-full h-[1px] bg-white/10 mb-16 origin-left" />

                    <div
                        ref={statsContainerRef}
                        className="flex flex-col md:flex-row justify-between items-center md:items-start gap-12 md:gap-8 opacity-0"
                    >
                        <StatCounter
                            value={145}
                            suffix=""
                            label="Years of Heritage"
                            description="Mastering horology since 1879 in the Swiss tradition"
                            duration={2.0}
                            delay={0}
                        />

                        {/* Vertical Divider */}
                        <div className="stat-divider hidden md:block w-[1px] h-24 bg-white/10 self-center origin-top" />

                        <StatCounter
                            value={280}
                            suffix="+"
                            label="Hours Per Timepiece"
                            description="Every movement hand-assembled by master craftsmen"
                            duration={2.5}
                            delay={0.2}
                        />

                        {/* Vertical Divider */}
                        <div className="stat-divider hidden md:block w-[1px] h-24 bg-white/10 self-center origin-top" />

                        <StatCounter
                            value={31}
                            suffix=""
                            label="Precision Jewels"
                            description="Hand-set rubies reducing friction to near zero"
                            duration={1.5}
                            delay={0.4}
                        />
                    </div>
                </div>

            </div>
        </section>
    );
}
