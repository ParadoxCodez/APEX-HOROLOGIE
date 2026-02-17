"use client";

import { useState, useCallback, useEffect } from "react";
import { ScrollTrigger } from "./lib/gsap";
import HeroScrollAnimation from "./components/HeroScrollAnimation";
import BrandStory from "./components/BrandStory";
import Collection from "./components/Collection";
import ContactForm from "./components/ContactForm";
import Footer from "./components/Footer";
import WatchModal from "./components/WatchModal";
import PageWrapper from "./components/PageWrapper";
import soundEngine from "./lib/soundEngine";

export default function Home() {
  const [selectedWatch, setSelectedWatch] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    // Force refresh ScrollTrigger after everything is likely mounted/measured
    // This fixes the hero scroll sometimes breaking on initial load
    setTimeout(() => {
      ScrollTrigger.refresh();
    }, 500);

    // Initialize audio on first interaction
    const initSound = () => {
      soundEngine.init();
      window.removeEventListener("click", initSound);
      window.removeEventListener("keydown", initSound);
    };

    window.addEventListener("click", initSound);
    window.addEventListener("keydown", initSound);

    return () => {
      window.removeEventListener("click", initSound);
      window.removeEventListener("keydown", initSound);
    };
  }, []);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const openModal = useCallback((watch: any) => {
    soundEngine.playModalOpen();
    setSelectedWatch(watch);
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setTimeout(() => setSelectedWatch(null), 700);
  }, []);

  return (
    <PageWrapper>
      <main>
        {/* ── Hero: Scroll-driven watch animation ──────────────── */}
        <HeroScrollAnimation />

        {/* ── Brand Story ──────────────────────────────────────── */}
        <BrandStory />

        {/* ── The Collection ───────────────────────────────────── */}
        <Collection onWatchSelect={openModal} />

        {/* ── Contact / Private Viewing ────────────────────────── */}
        <ContactForm />
      </main>

      {/* ── Footer ─────────────────────────────────────────────── */}
      <Footer />

      {/* ── Watch Detail Modal ─────────────────────────────────── */}
      {selectedWatch && (
        <WatchModal
          watch={selectedWatch}
          isOpen={modalOpen}
          onClose={closeModal}
        />
      )}
    </PageWrapper>
  );
}
