import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// ── Register plugins ───────────────────────────────────────────────
gsap.registerPlugin(ScrollTrigger);

// ── Global GSAP defaults for a luxury, smooth feel ─────────────────
gsap.defaults({
    ease: "power2.out",
    duration: 1,
});

// ── ScrollTrigger defaults ─────────────────────────────────────────
ScrollTrigger.defaults({
    toggleActions: "play none none reverse",
});

export { gsap, ScrollTrigger };
