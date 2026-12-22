import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { motion } from 'motion/react';
import { EditorialButton } from '@/src/components/buttons/EditorialButton';
import { HeroCurtain } from '@/src/components/overlays/HeroCurtain';
import { MaldivesConditionsWidget } from '@/src/components/overlays/MaldivesConditionsWidget';
import { BlurTextReveal } from '@/src/components/typography/BlurTextReveal';
import { runHeroAnimations } from '@/src/animations/heroAnimation';
import { scrollToHash } from '@/src/animations/scrollAnimations';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { unsplashCssVar } from '@/src/utils/media';
import { useGSAP } from '@gsap/react';

interface HeroSectionProps {
  /** Optional aerial Maldives MP4/WebM video URL; falls back cleanly to optimized photography */
  videoSrc?: string;
}

const HERO_PHOTO_ID = '1514282401047-d79a71a590e8';
const HERO_POSTER_URL = '/assets/maldivas-hero-poster.jpg';
const HERO_TITLE_LETTERS = ['S', 'O', 'L', 'É', 'R', 'A'];

export function HeroSection({ videoSrc }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reducedMotion = useReducedMotion();
  const [curtainComplete, setCurtainComplete] = useState(reducedMotion);
  const [hoveredLetter, setHoveredLetter] = useState<number | null>(null);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !videoSrc) return;
    vid.muted = true;
    const playPromise = vid.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Poster frame remains displayed cleanly if autoplay is paused by browser policy
      });
    }
  }, [videoSrc]);

  useGSAP(
    () => {
      if (!sectionRef.current) return;
      return runHeroAnimations(sectionRef.current, reducedMotion, () => {
        setCurtainComplete(true);
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  const handleDiscoverClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    scrollToHash('#island');
  };

  return (
    <section
      id="arrival"
      ref={sectionRef}
      className="relative flex flex-col justify-between overflow-hidden bg-[#183D35] text-[#F5F2EA] min-h-[600px] sm:min-h-[640px] pb-10 sm:pb-14 min-[901px]:pb-[72px]"
      style={{
        height: '100svh',
        paddingLeft: 'var(--g)',
        paddingRight: 'var(--g)',
      }}
    >
      {/* Aerial Maldives Backdrop + Web-Optimized Video Layer */}
      <div
        className="hero-bg im absolute inset-x-0 -top-[6%] -bottom-[6%] will-change-transform"
        style={
          {
            '--i': videoSrc
              ? `url("${HERO_POSTER_URL}")`
              : unsplashCssVar(HERO_PHOTO_ID, 2200),
          } as CSSProperties
        }
      >
        {videoSrc ? (
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            src={videoSrc}
            poster={HERO_POSTER_URL}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
          />
        ) : null}
      </div>

      {/* Cinematic Atmospheric Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'linear-gradient(180deg, rgba(16,44,38,0.52), rgba(16,44,38,0.18) 44%, rgba(14,38,32,0.7))',
        }}
      />

      {/* Opening Curtain */}
      <HeroCurtain hidden={curtainComplete} />

      {/* Live Maldives Weather & Tide Telemetry */}
      <MaldivesConditionsWidget />

      {/* Editorial Hero Content */}
      <div className="relative z-[2] flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-end justify-between gap-6 sm:gap-8 pr-0 min-[901px]:pr-12">
        <div className="hero-content-item w-full sm:w-auto">
          <h1
            aria-label="SOLÉRA"
            onMouseLeave={() => setHoveredLetter(null)}
            className="-ml-[0.04em] inline-flex flex-wrap items-baseline tracking-[0.08em] sm:tracking-[0.1em] select-none cursor-default"
            style={{ fontSize: 'clamp(50px, 14vw, 160px)', lineHeight: 0.96 }}
          >
            {HERO_TITLE_LETTERS.map((char, idx) => {
              const distance =
                hoveredLetter === null ? null : Math.abs(hoveredLetter - idx);
              const hoverY =
                distance === 0 ? -12 : distance === 1 ? -5 : 0;
              const hoverScale =
                distance === 0 ? 1.07 : distance === 1 ? 1.025 : 1;
              const hoverRotate =
                distance === 0 ? (idx % 2 === 0 ? -2.5 : 2.5) : 0;
              const isActive = distance === 0;
              const isDimmed = hoveredLetter !== null && distance !== null && distance >= 2;

              return (
                <span
                  key={`${char}-${idx}`}
                  aria-hidden="true"
                  className="inline-block overflow-hidden pt-4 pb-2 -mt-4 -mb-2 pr-[0.04em]"
                >
                  <span className="hero-title-letter inline-block will-change-transform">
                    <motion.span
                      className="inline-block will-change-transform transition-colors duration-300"
                      onMouseEnter={() => {
                        if (!reducedMotion) setHoveredLetter(idx);
                      }}
                      animate={
                        reducedMotion
                          ? undefined
                          : {
                              y: hoverY,
                              scale: hoverScale,
                              rotate: hoverRotate,
                              opacity: isDimmed ? 0.72 : 1,
                              color: isActive ? '#E7DAC0' : '#F5F2EA',
                              textShadow: isActive
                                ? '0 10px 28px rgba(216,205,186,0.42)'
                                : '0 0 0 rgba(216,205,186,0)',
                            }
                      }
                      transition={{
                        type: 'spring',
                        stiffness: 340,
                        damping: 22,
                        mass: 0.7,
                      }}
                    >
                      {char}
                    </motion.span>
                  </span>
                </span>
              );
            })}
          </h1>
          <BlurTextReveal
            text="A world apart. A place of your own."
            delay={reducedMotion ? 0 : 0.25}
            className="mt-3 sm:mt-4 italic"
            style={{
              fontFamily: 'var(--serif)',
              fontSize: 'clamp(19px, 2.2vw, 30px)',
            }}
          />
        </div>

        <div className="hero-content-item self-start sm:self-end w-full sm:w-auto">
          <EditorialButton
            href="#island"
            variant="ghost"
            onClick={handleDiscoverClick}
            className="w-full sm:w-auto"
          >
            Discover the island
          </EditorialButton>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div
        aria-hidden="true"
        className="hidden min-[901px]:flex absolute right-[var(--g)] bottom-[72px] z-[2] items-center gap-[14px] text-[10px] font-semibold tracking-[0.3em] uppercase"
        style={{ writingMode: 'vertical-rl' }}
      >
        SCROLL
        <i className="solera-scroll-line block" />
      </div>
    </section>
  );
}
