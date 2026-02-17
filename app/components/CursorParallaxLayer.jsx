"use client";

import { useCursorParallax } from "../hooks/useParallax";

const GRAIN_SVG = `data:image/svg+xml,%3Csvg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"%3E%3Cfilter id="noiseFilter"%3E%3CfeTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/%3E%3C/filter%3E%3Crect width="100%25" height="100%25" filter="url(%23noiseFilter)" opacity="1"/%3E%3C/svg%3E`;

export default function CursorParallaxLayer() {
    const grainRef = useCursorParallax(5);

    return (
        <div
            ref={grainRef}
            style={{
                position: "fixed",
                inset: "-10%", // Larger than viewport to allow movement
                width: "120%",
                height: "120%",
                backgroundImage: `url("${GRAIN_SVG}")`,
                opacity: 0.03,
                pointerEvents: "none",
                zIndex: 40,
                willChange: "transform",
            }}
        />
    );
}
