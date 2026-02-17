"use client";

import { useEffect, useRef } from "react";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { gsap, ScrollTrigger } from "../lib/gsap";
import { useScrollParallax } from "../hooks/useParallax";
import watches from "../data/watches";
import WatchCard from "./WatchCard"; // Import WatchCard

export default function Collection({ onWatchSelect }) {
    const sectionRef = useRef(null);
    const headingRef = useRef(null);
    const viewAllBtnRef = useRef(null);

    // Parallax refs
    const subtitleRef = useScrollParallax(0.7);
    const titleRef = useScrollParallax(0.6);
    const lineRef = useScrollParallax(0.8);

    useEffect(() => {
        const ctx = gsap.context(() => {
            // ── Heading fade-in ─────────────────────────────────────
            gsap.fromTo(
                headingRef.current,
                { opacity: 0, y: 40 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 1,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: "top 75%",
                        toggleActions: "play none none reverse",
                    },
                }
            );

            // ── Card stagger animation ──────────────────────────────
            const cards = document.querySelectorAll(".watch-card");
            if (cards.length) {
                ScrollTrigger.create({
                    id: "collection-reveal",
                    trigger: ".collection-grid",
                    start: "top 80%",
                    once: true,
                    onEnter: () => {
                        gsap.fromTo(
                            cards,
                            { opacity: 0, y: 60 },
                            {
                                opacity: 1,
                                y: 0,
                                duration: 0.8,
                                ease: "power3.out",
                                stagger: {
                                    amount: 0.6,
                                    from: "start",
                                },
                            }
                        );
                    },
                });
            }

            // ── View All Btn ──────────────────────────────
            if (viewAllBtnRef.current) {
                gsap.fromTo(viewAllBtnRef.current,
                    { opacity: 0, y: 20 },
                    {
                        opacity: 1, y: 0,
                        duration: 0.8,
                        delay: 0.8,
                        ease: "power2.out",
                        scrollTrigger: {
                            trigger: ".collection-grid",
                            start: "bottom 90%"
                        }
                    }
                );
            }

        }, sectionRef);

        return () => ctx.revert();
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    // Determine count string
    const countStr = watches.length < 10 ? `0${watches.length}` : watches.length;

    return (
        <section
            id="collection"
            ref={sectionRef}
            className="relative bg-[#0a0a0a] py-[120px] md:py-[160px] overflow-hidden"
        >
            <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 relative">
                {/* ── Count Indicator ──────────────────────────────── */}
                <div className="absolute top-0 right-6 md:right-16 hidden md:block">
                    <span className="font-inter text-[9px] tracking-[0.4em] text-white/25">
                        {countStr} TIMEPIECES
                    </span>
                </div>

                {/* ── Section heading ──────────────────────────────── */}
                <div ref={headingRef} className="text-center mb-[60px] md:mb-[80px] opacity-0">
                    <p ref={subtitleRef} className="will-change-transform text-xs tracking-[0.4em] uppercase text-white/30 mb-5">
                        Masterpieces
                    </p>
                    <h2 ref={titleRef} className="will-change-transform font-playfair text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-white font-normal tracking-[0.18em] uppercase mb-6">
                        The Collection
                    </h2>
                    <div ref={lineRef} className="will-change-transform w-16 h-[1px] bg-white/20 mx-auto" />
                </div>

                {/* ── Watch grid ───────────────────────────────────── */}
                <div className="collection-grid">
                    {watches.map((watch, index) => (
                        <WatchCard
                            key={watch.id}
                            watch={watch}
                            index={index}
                            onDiscover={onWatchSelect}
                        />
                    ))}
                </div>

                {/* ── View all CTA ─────────────────────────────────── */}
                <div ref={viewAllBtnRef} className="text-center mt-20 opacity-0">
                    <button
                        onClick={scrollToTop}
                        className="inline-flex items-center gap-3 py-3 px-6 text-[0.7rem] tracking-[0.25em] uppercase text-white/60 transition-all duration-300 hover:text-[#D4AF37] group border border-transparent hover:border-[#D4AF37]/20"
                    >
                        View All Timepieces
                        <svg
                            className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={1.5}
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3"
                            />
                        </svg>
                    </button>
                </div>
            </div>
        </section>
    );
}
