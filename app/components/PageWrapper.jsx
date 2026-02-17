"use client";

import { useState, useCallback } from "react";
import LoadingScreen from "./LoadingScreen";
import Header from "./Header";

/* ═══════════════════════════════════════════════════════════════════
   PageWrapper
   ─────────────────────────────────────────────────────────────────
   LoadingScreen is a z-9999 fixed overlay that sits ON TOP of
   normally-rendered content. Its curtain wipe slides up to reveal
   the page underneath.
   Header receives isLoaded to trigger its entrance animation.
   ═══════════════════════════════════════════════════════════════════ */

export default function PageWrapper({ children }) {
    const [isLoading, setIsLoading] = useState(true);

    const handleComplete = useCallback(() => {
        setIsLoading(false);
    }, []);

    return (
        <>
            {isLoading && <LoadingScreen onComplete={handleComplete} />}
            <Header isLoaded={!isLoading} />
            {children}
        </>
    );
}
