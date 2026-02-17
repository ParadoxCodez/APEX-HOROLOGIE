import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';

// SCROLL PARALLAX HOOK
export const useScrollParallax = (speed = 0.5) => {
    const elementRef = useRef(null);

    useEffect(() => {
        const el = elementRef.current;
        if (!el) return;

        const tl = gsap.to(el, {
            yPercent: -20 * speed,
            ease: "none",
            scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
                invalidateOnRefresh: true,
            }
        });

        return () => tl.kill();
    }, [speed]);

    return elementRef;
};

// CURSOR PARALLAX HOOK
export const useCursorParallax = (strength = 20) => {
    const elementRef = useRef(null);

    useEffect(() => {
        const el = elementRef.current;
        if (!el) return;

        // Disable on touch devices
        if (typeof window !== "undefined" && window.matchMedia('(pointer: coarse)').matches) return;

        let rafId;

        const handleMouseMove = (e) => {
            if (rafId) cancelAnimationFrame(rafId);

            rafId = requestAnimationFrame(() => {
                const x = (e.clientX / window.innerWidth - 0.5) * strength;
                const y = (e.clientY / window.innerHeight - 0.5) * strength;

                gsap.to(el, {
                    x,
                    y,
                    duration: 1.2,
                    ease: "power2.out",
                    overwrite: "auto",
                });
            });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, [strength]);

    return elementRef;
};

// const parallaxHooks = { useScrollParallax, useCursorParallax };
// export default parallaxHooks;
