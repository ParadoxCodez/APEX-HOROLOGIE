"use client";

import useTilt from "../hooks/useTilt";
import MagneticButton from "./MagneticButton";
import Image from "next/image";

/* ═══════════════════════════════════════════════════════════════════
   WatchCard — Interactive 3D tilt card for watch display
   ─────────────────────────────────────────────────────────────────
   Displays watch details with a premium 3D tilt effect on hover.
   Includes glare, image scale, and magnetic discover button.
   ═══════════════════════════════════════════════════════════════════ */

export default function WatchCard({ watch, onDiscover, index }) {
    const { cardRef, glareRef } = useTilt({
        maxTilt: 10,
        glareOpacity: 0.12,
        scale: 1.03,
        speed: 0.4,
        perspective: 1000,
    });

    return (
        <div
            ref={cardRef}
            className="watch-card group"
            style={{ transformStyle: "preserve-3d" }}
            data-index={index}
        >
            {/* Glare overlay */}
            <div ref={glareRef} className="watch-card-glare" />

            {/* Watch Image Container */}
            <div className="watch-card-image-container">
                <Image
                    src={watch.image}
                    alt={watch.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="watch-card-image"
                    data-cursor="watch"
                />

                {/* Subtle gold border that appears on hover */}
                <div className="watch-card-border" />
            </div>

            {/* Card Content */}
            <div className="watch-card-content">
                {/* Reference number */}
                <span className="watch-card-ref">{watch.reference}</span>

                {/* Watch name */}
                <h3 className="watch-card-name group-hover:text-white/90 transition-colors duration-300">
                    {watch.name}
                </h3>

                {/* Tagline */}
                <p className="watch-card-tagline">{watch.tagline}</p>

                {/* Price */}
                <span className="watch-card-price">{watch.price}</span>

                {/* Divider */}
                <div className="watch-card-divider" />

                {/* Discover Button */}
                <MagneticButton
                    className="watch-card-btn"
                    onClick={() => onDiscover && onDiscover(watch)}
                    strength={0.2}
                    radius={60}
                >
                    <span>DISCOVER</span>
                    <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1"
                    >
                        <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                </MagneticButton>
            </div>
        </div>
    );
}
