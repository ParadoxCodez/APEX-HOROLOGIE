"use client";

import { useState, useEffect, useRef, useCallback } from "react";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { gsap, ScrollTrigger } from "../lib/gsap";

const TOTAL_FRAMES = 192;
const SCROLL_HEIGHT = "100vh"; // Pinned container height

// ── Helpers ─────────────────────────────────────────────────────────
function padFrame(num) {
    return String(num).padStart(4, "0");
}

function framePath(index) {
    return `/frames/${padFrame(index)}.jpg`;
}

// ── Vignette + grain overlays (drawn once, cached) ──────────────────
let vignetteCache = null;

function createVignette(w, h) {
    const offscreen = document.createElement("canvas");
    offscreen.width = w;
    offscreen.height = h;
    const ctx = offscreen.getContext("2d");

    // Radial gradient vignette — darker corners
    const cx = w / 2;
    const cy = h / 2;
    const radius = Math.max(w, h) * 0.75;
    const gradient = ctx.createRadialGradient(cx, cy, radius * 0.35, cx, cy, radius);
    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(0.6, "rgba(0,0,0,0.15)");
    gradient.addColorStop(1, "rgba(0,0,0,0.55)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    return offscreen;
}

let grainCache = null;

function createGrain(w, h) {
    const offscreen = document.createElement("canvas");
    offscreen.width = w;
    offscreen.height = h;
    const ctx = offscreen.getContext("2d");

    const imageData = ctx.createImageData(w, h);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
        const v = Math.random() * 255;
        data[i] = v;       // R
        data[i + 1] = v;   // G
        data[i + 2] = v;   // B
        data[i + 3] = 12;  // Very subtle alpha
    }

    ctx.putImageData(imageData, 0, 0);
    return offscreen;
}

// ══════════════════════════════════════════════════════════════════════
export default function HeroScrollAnimation() {
    const canvasRef = useRef(null);
    const containerRef = useRef(null);
    const imagesRef = useRef([]);
    const currentFrameRef = useRef(-1);
    const rafIdRef = useRef(null);
    const targetFrameRef = useRef(0);
    const targetScaleRef = useRef(1); // Target scale (for zoom)
    const lastDrawnScaleRef = useRef(1); // Last rendered scale

    // New Refs for Atmospheric Elements
    const spotlightRef = useRef(null);
    const leftLineRef = useRef(null);
    const rightLineRef = useRef(null);
    const particlesRef = useRef([]);
    const cornerRefs = useRef([]);
    const scrollIndicatorRef = useRef(null);
    const scrollLineRef = useRef(null);
    const estRef = useRef(null);

    // Story Text Refs
    const storyRefs = useRef([]); // Indexes: 0, 1, 2, 3, 4 (Final)

    // Animation Flags
    const hasTriggeredLines = useRef(false);
    const hasTriggeredCorners = useRef(false);
    const hasTriggeredEst = useRef(false);

    const [isLoading, setIsLoading] = useState(true);
    const [loadProgress, setLoadProgress] = useState(0);

    // ── Draw a single frame + overlays ────────────────────────────────
    const drawFrame = useCallback((frameIndex, scale = 1) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        // Skip if same frame AND same scale (approx)
        if (frameIndex === currentFrameRef.current && Math.abs(scale - lastDrawnScaleRef.current) < 0.001) return;

        const ctx = canvas.getContext("2d", { alpha: false });
        const img = imagesRef.current[frameIndex];
        if (!img || !img.complete) return;

        const w = canvas.width;
        const h = canvas.height;

        // Clear with black
        ctx.fillStyle = "#0a0a0a";
        ctx.fillRect(0, 0, w, h);

        // ── Cover-fit calculation ────────────────────────────────
        const canvasRatio = w / h;
        const imgRatio = img.width / img.height;
        let drawWidth, drawHeight, offsetX, offsetY;

        if (imgRatio > canvasRatio) {
            drawHeight = h;
            drawWidth = img.width * (h / img.height);
            offsetX = (w - drawWidth) / 2;
            offsetY = 0;
        } else {
            drawWidth = w;
            drawHeight = img.height * (w / img.width);
            offsetX = 0;
            offsetY = (h - drawHeight) / 2;
        }

        // ── Apply scale (zoom effect in first 20%) ──────────────
        if (scale !== 1) {
            const scaledW = drawWidth * scale;
            const scaledH = drawHeight * scale;
            offsetX = (w - scaledW) / 2;
            offsetY = (h - scaledH) / 2;
            drawWidth = scaledW;
            drawHeight = scaledH;
        }

        ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);

        // ── Vignette overlay ────────────────────────────────────
        if (!vignetteCache || vignetteCache.width !== w || vignetteCache.height !== h) {
            vignetteCache = createVignette(w, h);
        }
        ctx.drawImage(vignetteCache, 0, 0);

        // ── Film grain overlay ──────────────────────────────────
        if (!grainCache || grainCache.width !== w || grainCache.height !== h) {
            grainCache = createGrain(w, h);
        }
        ctx.drawImage(grainCache, 0, 0);

        currentFrameRef.current = frameIndex;
        lastDrawnScaleRef.current = scale;
    }, []);

    // ── Smooth rAF render loop ────────────────────────────────────────
    // Only redraws when targetFrame differs from currentFrame
    const startRenderLoop = useCallback(() => {
        const tick = () => {
            const target = targetFrameRef.current;
            const current = currentFrameRef.current;
            const targetScale = targetScaleRef.current;
            const currentScale = lastDrawnScaleRef.current;

            if (target !== current || Math.abs(targetScale - currentScale) > 0.001) {
                drawFrame(target, targetScale);
            }

            rafIdRef.current = requestAnimationFrame(tick);
        };
        rafIdRef.current = requestAnimationFrame(tick);
    }, [drawFrame]);

    // ── Preload images in sequential batches for steady progress ──────
    useEffect(() => {
        let loadedCount = 0;
        const images = new Array(TOTAL_FRAMES);
        let cancelled = false;

        const updateProgress = () => {
            if (cancelled) return;
            const pct = Math.round((loadedCount / TOTAL_FRAMES) * 100);
            setLoadProgress(pct);
        };

        const onAllLoaded = () => {
            if (cancelled) return;
            imagesRef.current = images;
            setIsLoading(false);

            requestAnimationFrame(() => {
                const canvas = canvasRef.current;
                if (canvas) {
                    const dpr = Math.min(window.devicePixelRatio || 1, 2);
                    canvas.width = window.innerWidth * dpr;
                    canvas.height = window.innerHeight * dpr;
                    drawFrame(0);
                }
            });
        };

        // Load in parallel with concurrency limit for smoother progress
        const CONCURRENCY = 8;
        let nextIndex = 0;

        const loadNext = () => {
            if (nextIndex >= TOTAL_FRAMES) return;
            const i = nextIndex++;
            const img = new Image();
            img.src = framePath(i + 1);

            const onDone = () => {
                loadedCount++;
                updateProgress();
                if (loadedCount === TOTAL_FRAMES) {
                    onAllLoaded();
                } else {
                    loadNext(); // Chain next load
                }
            };

            img.onload = onDone;
            img.onerror = onDone;
            images[i] = img;
        };

        // Start initial batch
        for (let c = 0; c < CONCURRENCY; c++) {
            loadNext();
        }

        return () => { cancelled = true; };
    }, [drawFrame]);

    // ── Handle resize (debounced) ─────────────────────────────────────
    useEffect(() => {
        if (isLoading) return;

        let resizeTimer;
        const handleResize = () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                const canvas = canvasRef.current;
                if (!canvas) return;

                const dpr = Math.min(window.devicePixelRatio || 1, 2);
                canvas.width = window.innerWidth * dpr;
                canvas.height = window.innerHeight * dpr;

                // Invalidate overlay caches
                vignetteCache = null;
                grainCache = null;

                currentFrameRef.current = -1; // Force redraw
                drawFrame(targetFrameRef.current);
            }, 100);
        };

        window.addEventListener("resize", handleResize);
        return () => {
            clearTimeout(resizeTimer);
            window.removeEventListener("resize", handleResize);
        };
    }, [isLoading, drawFrame]);

    // ── Animations: Particles & Scroll Indicator Loop ─────────────────
    useEffect(() => {
        if (isLoading) return;

        // Particle Animations
        if (particlesRef.current.length > 0) {
            particlesRef.current.forEach((particle) => {
                if (!particle) return;
                gsap.to(particle, {
                    y: "-=30",
                    opacity: 0.4,
                    duration: 2 + Math.random() * 2,
                    repeat: -1,
                    yoyo: true,
                    ease: "sine.inOut",
                    delay: Math.random() * 2
                });
            });
        }

        // Scroll Line Animation
        if (scrollLineRef.current) {
            gsap.to(scrollLineRef.current, {
                scaleY: 0,
                transformOrigin: "top center",
                duration: 1.2,
                repeat: -1,
                ease: "power2.in"
            });
        }

    }, [isLoading]);

    // ── Mouse Parallax (Update) ──────────────────────────────────────
    useEffect(() => {
        if (isLoading) return;

        // Disable on touch
        if (typeof window !== "undefined" && window.matchMedia('(pointer: coarse)').matches) return;

        let rafId;

        const handleMouseMove = (e) => {
            if (rafId) cancelAnimationFrame(rafId);

            rafId = requestAnimationFrame(() => {
                const xPercent = (e.clientX / window.innerWidth - 0.5);
                const yPercent = (e.clientY / window.innerHeight - 0.5);

                // Spotlight - Strength 6
                if (spotlightRef.current) {
                    gsap.to(spotlightRef.current, {
                        x: xPercent * 6,
                        y: yPercent * 6,
                        duration: 1.5,
                        ease: "power2.out",
                        overwrite: "auto"
                    });
                }

                // EST. 1879 - Strength 12
                if (estRef.current) {
                    gsap.to(estRef.current, {
                        x: xPercent * 12,
                        y: yPercent * 12,
                        duration: 1.2,
                        ease: "power2.out",
                        overwrite: "auto"
                    });
                }
            });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, [isLoading]);


    // ── Story System Logic ──────────────────────────────────────────
    const STAGES = [
        { fadeIn: 0.02, fadeOut: 0.13 }, // Stage 0
        { fadeIn: 0.17, fadeOut: 0.33 }, // Stage 1
        { fadeIn: 0.37, fadeOut: 0.53 }, // Stage 2
        { fadeIn: 0.57, fadeOut: 0.73 }, // Stage 3
        { fadeIn: 0.77, fadeOut: 1.20 }  // Stage 4 (Reveal) - fadeOut > 1 to stay
    ];

    const updateStoryText = useCallback((progress) => {
        STAGES.forEach((stage, i) => {
            const { fadeIn, fadeOut } = stage;
            const ref = storyRefs.current[i];

            if (!ref) return;

            // Opacity calculation
            let opacity = 0;

            if (progress >= fadeIn && progress <= fadeOut) {
                // Calculate opacity within stage
                const stageProgress = (progress - fadeIn) / (fadeOut - fadeIn);

                if (stageProgress < 0.15) {
                    // Fade in phase
                    opacity = stageProgress / 0.15;
                } else if (stageProgress > 0.85) {
                    // Fade out phase (except last stage)
                    opacity = i === STAGES.length - 1 ? 1 : 1 - ((stageProgress - 0.85) / 0.15);
                } else {
                    // Full visibility
                    opacity = 1;
                }
            }

            // Optimization: Only update if strictly needed
            gsap.set(ref, { opacity });
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);


    // ── Main Scroll Logic ─────────────────────────────────────────────
    useEffect(() => {
        if (isLoading) return;

        // Start the rAF render loop
        startRenderLoop();

        const ctx = gsap.context(() => {

            ScrollTrigger.create({
                id: "hero-scroll",
                trigger: containerRef.current,
                start: "top top",
                end: "+=4000",
                scrub: 1,
                pin: true,
                invalidateOnRefresh: true,
                refreshPriority: 1,
                onUpdate: (self) => {
                    const progress = self.progress;

                    // 1. Frame Update
                    const frame = Math.round(progress * (TOTAL_FRAMES - 1));

                    // Zoom effect first 20%
                    let scale = 1;
                    if (progress < 0.2) {
                        scale = 0.95 + (progress / 0.2) * 0.05;
                    }

                    targetScaleRef.current = scale;
                    if (targetFrameRef.current !== frame) {
                        targetFrameRef.current = frame;
                    }

                    // 2. Story Text Update
                    updateStoryText(progress);

                    // 3. Atmospheric Trigger Animations

                    // Spotlight Opacity (0 -> 1 as scroll starts)
                    // We map scroll 0->0.05 to opacity 0->1
                    if (spotlightRef.current) {
                        const spotOp = progress < 0.1 ? progress / 0.1 : 1;
                        gsap.set(spotlightRef.current, { opacity: spotOp });
                    }

                    // Gold Lines (Appear at 0.1)
                    if (progress > 0.1 && !hasTriggeredLines.current) {
                        hasTriggeredLines.current = true;
                        if (leftLineRef.current) {
                            gsap.to(leftLineRef.current, { width: 120, duration: 1, ease: "power2.out" });
                        }
                        if (rightLineRef.current) {
                            gsap.to(rightLineRef.current, { width: 120, duration: 1, ease: "power2.out" });
                        }
                    }

                    // Corner Accents (Fade in at 0.05)
                    if (progress > 0.05 && !hasTriggeredCorners.current) {
                        hasTriggeredCorners.current = true;
                        cornerRefs.current.forEach(corner => {
                            if (corner) gsap.to(corner, { opacity: 1, duration: 0.8 });
                        });
                    }

                    // EST. 1879 (Fade in at 0.05)
                    if (progress > 0.05 && !hasTriggeredEst.current) {
                        hasTriggeredEst.current = true;
                        if (estRef.current) {
                            gsap.to(estRef.current, { opacity: 1, duration: 0.8 });
                        }
                    }

                    // Scroll Indicator (Fade out at 0.05)
                    if (scrollIndicatorRef.current) {
                        const indOp = progress < 0.05 ? 1 - (progress / 0.05) : 0;
                        gsap.set(scrollIndicatorRef.current, { opacity: indOp });
                    }
                },
            });

        }, containerRef);

        return () => {
            ctx.revert();
            if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
        };
    }, [isLoading, drawFrame, startRenderLoop, updateStoryText]);

    // ── Loading screen ────────────────────────────────────────────────
    if (isLoading) {
        return (
            <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#0a0a0a] text-white font-playfair">
                {/* Spinner */}
                <div className="relative mb-8">
                    <svg
                        width="48"
                        height="48"
                        viewBox="0 0 48 48"
                        fill="none"
                        className="animate-spin"
                        style={{ animationDuration: "2s" }}
                    >
                        <circle cx="24" cy="24" r="20" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" fill="none" />
                        <path d="M24 4 a20 20 0 0 1 20 20" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                    </svg>
                </div>
                <p className="text-[0.65rem] tracking-[0.35em] uppercase opacity-40 mb-8 font-sans">
                    Preparing Experience
                </p>
                <div className="w-[240px] h-[1px] bg-white/[0.06] rounded-full overflow-hidden">
                    <div
                        className="h-full bg-white/70 transition-all duration-500 ease-out rounded-full"
                        style={{ width: `${loadProgress}%` }}
                    />
                </div>
                <p className="text-[0.6rem] tracking-[0.2em] opacity-20 mt-5 font-sans tabular-nums">
                    {loadProgress}%
                </p>
            </div>
        );
    }

    // ── Main render ───────────────────────────────────────────────────
    return (
        <div
            ref={containerRef}
            className="relative bg-[#0a0a0a]"
            style={{ height: SCROLL_HEIGHT }}
        >
            {/* Canvas wrapper (Z-Index 0) */}
            <div className="relative w-full h-full overflow-hidden z-0">
                <canvas
                    ref={canvasRef}
                    className="block bg-[#0a0a0a]"
                    style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                    }}
                />
            </div>

            {/* ELEMENT 1: Gold Radial Spotlight (Z-Index 1) */}
            <div
                ref={spotlightRef}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-[1] opacity-0"
                style={{
                    width: '600px',
                    height: '600px',
                    background: 'radial-gradient(circle, rgba(212,175,55,0.06) 0%, rgba(212,175,55,0.02) 40%, transparent 70%)',
                }}
            />

            {/* ELEMENT 4: Floating Dust Particles (Z-Index 1) */}
            <div className="absolute inset-0 pointer-events-none z-[1] overflow-hidden">
                {[...Array(12)].map((_, i) => (
                    <div
                        key={i}
                        ref={el => { if (el) particlesRef.current[i] = el; }}
                        className="absolute rounded-full"
                        style={{
                            width: `${Math.random() * 2 + 1}px`,
                            height: `${Math.random() * 2 + 1}px`,
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                            backgroundColor: 'rgba(212,175,55,0.3)',
                            opacity: 0.1
                        }}
                    />
                ))}
            </div>

            {/* ELEMENT 2 & 3: Horizontal Gold Lines (Z-Index 2) */}
            <div
                ref={leftLineRef}
                className="absolute top-1/2 left-0 pointer-events-none z-[2]"
                style={{
                    height: '0.5px',
                    width: '0px',
                    background: 'linear-gradient(to right, transparent, rgba(212,175,55,0.4))',
                    transform: 'translateY(-50%)'
                }}
            />
            <div
                ref={rightLineRef}
                className="absolute top-1/2 right-0 pointer-events-none z-[2]"
                style={{
                    height: '0.5px',
                    width: '0px',
                    background: 'linear-gradient(to left, transparent, rgba(212,175,55,0.4))',
                    transform: 'translateY(-50%)'
                }}
            />

            {/* ELEMENT 5: Corner Accent Lines (Z-Index 3) */}
            <div className="z-[3] pointer-events-none">
                {/* Top Left */}
                <div ref={el => cornerRefs.current[0] = el} className="absolute top-[80px] left-[40px] w-[30px] h-[0.5px] bg-[rgba(212,175,55,0.25)] opacity-0" />
                <div ref={el => cornerRefs.current[1] = el} className="absolute top-[80px] left-[40px] w-[0.5px] h-[30px] bg-[rgba(212,175,55,0.25)] opacity-0" />
                {/* Top Right */}
                <div ref={el => cornerRefs.current[2] = el} className="absolute top-[80px] right-[40px] w-[30px] h-[0.5px] bg-[rgba(212,175,55,0.25)] opacity-0" />
                <div ref={el => cornerRefs.current[3] = el} className="absolute top-[80px] right-[40px] w-[0.5px] h-[30px] bg-[rgba(212,175,55,0.25)] opacity-0" />
                {/* Bottom Left */}
                <div ref={el => cornerRefs.current[4] = el} className="absolute bottom-[80px] left-[40px] w-[30px] h-[0.5px] bg-[rgba(212,175,55,0.25)] opacity-0" />
                <div ref={el => cornerRefs.current[5] = el} className="absolute bottom-[80px] left-[40px] w-[0.5px] h-[30px] bg-[rgba(212,175,55,0.25)] opacity-0" />
                {/* Bottom Right */}
                <div ref={el => cornerRefs.current[6] = el} className="absolute bottom-[80px] right-[40px] w-[30px] h-[0.5px] bg-[rgba(212,175,55,0.25)] opacity-0" />
                <div ref={el => cornerRefs.current[7] = el} className="absolute bottom-[80px] right-[40px] w-[0.5px] h-[30px] bg-[rgba(212,175,55,0.25)] opacity-0" />
            </div>

            {/* Vertical Left Text (Z-Index 4) */}
            <div className="absolute left-6 top-1/2 -translate-y-1/2 -rotate-90 origin-center pointer-events-none z-[4] whitespace-nowrap">
                <p className="font-sans text-[8px] tracking-[0.4em] text-white/15">
                    APEX HOROLOGIE · SWISS MADE
                </p>
            </div>

            {/* EST. 1879 Accent (Top Right) */}
            <div
                ref={estRef}
                className="absolute top-[100px] right-[60px] pointer-events-none z-[4] opacity-0"
            >
                <p className="font-sans text-[10px] tracking-[0.5em] text-[rgba(212,175,55,0.4)]">
                    EST. · 1879
                </p>
            </div>

            {/* STORY TEXT SYSTEM (Z-Index 5) */}
            <div className="z-[5] pointer-events-none text-center">

                {/* STAGE 0 */}
                <div
                    ref={el => storyRefs.current[0] = el}
                    className="absolute left-[60px] bottom-[140px] text-left opacity-0 max-w-[300px]"
                    style={{ textShadow: '0 0 40px rgba(0,0,0,0.8)' }}
                >
                    <p className="font-sans text-[9px] text-[#D4AF37] tracking-[0.4em] mb-4">THE MAKING OF</p>
                    <h2 className="font-playfair italic text-3xl md:text-4xl font-light text-white leading-tight">
                        From raw<br />components...
                    </h2>
                </div>

                {/* STAGE 1 */}
                <div
                    ref={el => storyRefs.current[1] = el}
                    className="absolute left-[60px] bottom-[140px] text-left opacity-0 max-w-[300px]"
                    style={{ textShadow: '0 0 40px rgba(0,0,0,0.8)' }}
                >
                    <p className="font-sans text-[9px] text-[#D4AF37] tracking-[0.4em] mb-4">THE CRAFT</p>
                    <h2 className="font-playfair italic text-3xl md:text-4xl font-light text-white leading-tight">
                        280 hours of<br />Swiss mastery...
                    </h2>
                </div>

                {/* STAGE 2 */}
                <div
                    ref={el => storyRefs.current[2] = el}
                    className="absolute left-[60px] bottom-[140px] text-left opacity-0 max-w-[300px]"
                    style={{ textShadow: '0 0 40px rgba(0,0,0,0.8)' }}
                >
                    <p className="font-sans text-[9px] text-[#D4AF37] tracking-[0.4em] mb-4">THE PRECISION</p>
                    <h2 className="font-playfair italic text-3xl md:text-4xl font-light text-white leading-tight">
                        31 jewels,<br />placed by hand...
                    </h2>
                </div>

                {/* STAGE 3 */}
                <div
                    ref={el => storyRefs.current[3] = el}
                    className="absolute left-[60px] bottom-[140px] text-left opacity-0 max-w-[300px]"
                    style={{ textShadow: '0 0 40px rgba(0,0,0,0.8)' }}
                >
                    <p className="font-sans text-[9px] text-[#D4AF37] tracking-[0.4em] mb-4">THE STANDARD</p>
                    <h2 className="font-playfair italic text-3xl md:text-4xl font-light text-white leading-tight">
                        Engineered to<br />last centuries...
                    </h2>
                </div>

                {/* STAGE 4 - FINAL REVEAL */}
                <div
                    ref={el => storyRefs.current[4] = el}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full text-center opacity-0"
                    style={{ textShadow: '0 0 40px rgba(0,0,0,0.8)' }}
                >
                    <h1 className="font-playfair text-4xl sm:text-5xl md:text-6xl lg:text-[64px] text-white tracking-[0.2em] uppercase leading-tight">
                        APEX HOROLOGIE
                    </h1>
                    <p className="font-sans text-[12px] text-white/50 tracking-[0.3em] mt-3 uppercase">
                        Maîtres Horlogers depuis 1879
                    </p>
                </div>
            </div>

            {/* ELEMENT 6: Bottom Scroll Indicator (Z-Index 6) */}
            <div
                ref={scrollIndicatorRef}
                className="absolute bottom-[40px] left-1/2 -translate-x-1/2 z-[6] flex flex-col items-center pointer-events-none"
            >
                <p className="text-[9px] tracking-[0.4em] uppercase text-white/30 font-sans mb-3">SCROLL</p>
                <div
                    ref={scrollLineRef}
                    className="w-[1px] h-[40px] bg-white/30"
                />
            </div>
        </div>
    );
}
