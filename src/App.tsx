/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Header } from '@/src/components/layout/Header';
import { MobileMenu } from '@/src/components/layout/MobileMenu';
import { Footer } from '@/src/components/layout/Footer';
import { AmbientAudioPlayer } from '@/src/components/layout/AmbientAudioPlayer';
import { HeroSection } from '@/src/sections/HeroSection';
import { EscapeSection } from '@/src/sections/EscapeSection';
import { IslandSection } from '@/src/sections/IslandSection';
import { VillasSection } from '@/src/sections/VillasSection';
import { ExperiencesSection } from '@/src/sections/ExperiencesSection';
import { RhythmSection } from '@/src/sections/RhythmSection';
import { PhilosophySection } from '@/src/sections/PhilosophySection';
import { EnquirySection } from '@/src/sections/EnquirySection';
import {
  destroySmoothScroll,
  initGlobalScrollReveals,
  initSmoothScroll,
} from '@/src/animations/scrollAnimations';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import sandLagoonBg from '@/src/assets/images/island_sand_lagoon_bg_1797877731635.jpg';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const mainRef = useRef<HTMLElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [userToggledAudio, setUserToggledAudio] = useState(false);

  const handleToggleMute = () => {
    setUserToggledAudio(true);
    setIsMuted((prev) => !prev);
  };

  // Sync Lenis smooth scroll with GSAP ScrollTrigger
  useEffect(() => {
    initSmoothScroll(reducedMotion);
    return () => {
      destroySmoothScroll();
    };
  }, [reducedMotion]);

  // Initialize global GSAP scroll reveals & parallax once mounted
  useEffect(() => {
    const mainEl = mainRef.current;
    if (!mainEl || reducedMotion) return;

    const cleanupReveals = initGlobalScrollReveals(mainEl);
    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 350);

    return () => {
      window.clearTimeout(refreshTimer);
      cleanupReveals();
    };
  }, [reducedMotion]);

  const handleCloseMenu = () => {
    setMenuOpen(false);
    window.setTimeout(() => burgerRef.current?.focus(), 80);
  };

  return (
    <MotionConfig reducedMotion="user">
      {/* Persistent Sunlit Maldivian Sand & Sea-Glass Shoreline Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#F5F2EA]"
      >
        <img
          src={sandLagoonBg}
          alt=""
          className="h-full w-full object-cover object-center opacity-95 scale-[1.02]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(245,242,234,0.34) 0%, rgba(245,242,234,0.18) 50%, rgba(245,242,234,0.36) 100%)',
          }}
        />
      </div>

      <Header
        menuOpen={menuOpen}
        onOpenMenu={() => setMenuOpen(true)}
        burgerRef={burgerRef}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
      />

      <AmbientAudioPlayer
        isMuted={isMuted}
        userInteractedToggle={userToggledAudio}
        onSyncMuted={setIsMuted}
      />

      <MobileMenu open={menuOpen} onClose={handleCloseMenu} />

      <main ref={mainRef} className="relative">
        <HeroSection videoSrc="/assets/maldivas-hero.mp4" />
        <EscapeSection />
        <RhythmSection />
        <VillasSection />
        <ExperiencesSection />
        <PhilosophySection />
        <IslandSection />
        <EnquirySection />
      </main>

      <Footer />
    </MotionConfig>
  );
}
