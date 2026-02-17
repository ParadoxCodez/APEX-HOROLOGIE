"use client";

import { useState, useRef } from "react";
import { gsap } from "../lib/gsap";
import soundEngine from "../lib/soundEngine";

const SoundOnIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" strokeWidth="1.5">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
);

const SoundOffIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <line x1="23" y1="9" x2="17" y2="15" />
        <line x1="17" y1="9" x2="23" y2="15" />
    </svg>
);

const SoundToggle = () => {
    const [soundOn, setSoundOn] = useState(false);
    const btnRef = useRef(null);

    const handleToggle = () => {
        // Init audio context on first interaction explicitly
        // (usually handled by global click listener, but good to be redundant here)
        soundEngine.init();

        const newState = soundEngine.toggle();
        setSoundOn(newState);

        // Animate button
        gsap.fromTo(
            btnRef.current,
            { scale: 1 },
            {
                scale: 0.85,
                duration: 0.1,
                yoyo: true,
                repeat: 1,
                ease: "power2.inOut",
            }
        );

        // Play tick to confirm sound is on
        if (newState) {
            setTimeout(() => soundEngine.playTick(), 100);
        }
    };

    return (
        <div
            ref={btnRef}
            onClick={handleToggle}
            className="fixed bottom-8 right-8 z-[1000] w-10 h-10 flex items-center justify-center rounded-full bg-white/5 border border-white/10 backdrop-blur-md cursor-none group transition-all duration-300 hover:border-[#D4AF37]/40 hover:scale-105"
        >
            {soundOn ? <SoundOnIcon /> : <SoundOffIcon />}

            {/* Tooltip */}
            <span className="absolute -top-8 left-1/2 -translate-x-1/2 text-[9px] font-inter tracking-[0.2em] text-[#D4AF37] opacity-0 transition-opacity duration-300 group-hover:opacity-100 whitespace-nowrap pointer-events-none">
                {soundOn ? 'SOUND ON' : 'SOUND OFF'}
            </span>
        </div>
    );
};

export default SoundToggle;
