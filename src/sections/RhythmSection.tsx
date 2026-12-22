import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RHYTHM_MOMENTS } from '@/src/data/experiences';
import { scrollToPosition } from '@/src/animations/scrollAnimations';
import { SOLERA_EASE } from '@/src/animations/motionConfig';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { unsplashCssVar } from '@/src/utils/media';

gsap.registerPlugin(ScrollTrigger);

export function RhythmSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const sunRef = useRef<SVGCircleElement>(null);
  const reducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const updateSun = (progress: number) => {
      const angle = Math.PI * (1 - progress);
      if (sunRef.current) {
        sunRef.current.setAttribute('cx', String(60 + 54 * Math.cos(angle)));
        sunRef.current.setAttribute('cy', String(56 - 54 * Math.sin(angle)));
      }
    };

    const st = ScrollTrigger.create({
      trigger: sectionEl,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const p = Math.min(1, Math.max(0, self.progress));
        const nextIndex = Math.min(3, Math.floor(p * 4));
        setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
        updateSun(p);
      },
    });

    updateSun(0);
    return () => {
      st.kill();
    };
  }, []);

  const handleMomentClick = (idx: number) => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    if (reducedMotion) {
      setActiveIndex(idx);
      const p = (idx + 0.5) / 4;
      const angle = Math.PI * (1 - p);
      if (sunRef.current) {
        sunRef.current.setAttribute('cx', String(60 + 54 * Math.cos(angle)));
        sunRef.current.setAttribute('cy', String(56 - 54 * Math.sin(angle)));
      }
      return;
    }

    const top = sectionEl.offsetTop;
    const range = Math.max(1, sectionEl.offsetHeight - window.innerHeight);
    scrollToPosition(top + (range * (idx + 0.5)) / 4);
  };

  const activeMoment = RHYTHM_MOMENTS[activeIndex];

  return (
    <section
      id="rhythm"
      ref={sectionRef}
      aria-label="A different rhythm"
      className="relative h-[400vh] p-0 bg-[#183D35]"
    >
      <div
        className="sticky top-0 flex items-end overflow-hidden text-[#F5F2EA] pb-10 sm:pb-16 min-[901px]:pb-[88px]"
        style={{
          height: '100svh',
          paddingLeft: 'var(--g)',
          paddingRight: 'var(--g)',
        }}
      >
        {/* Crossfading Atmosphere Photography */}
        <div className="absolute inset-0">
          {RHYTHM_MOMENTS.map((moment, idx) => (
            <div
              key={moment.id}
              className={`im absolute inset-0 transition-opacity duration-[1200ms] ease-[cubic-bezier(0.22,0.61,0.36,1)] ${
                idx === activeIndex ? 'opacity-100' : 'opacity-0'
              }`}
              style={
                {
                  '--i': unsplashCssVar(moment.imageId, 2000),
                } as CSSProperties
              }
              aria-hidden="true"
            />
          ))}
        </div>

        {/* Time-of-Day Color Atmosphere Overlay */}
        <div
          aria-hidden="true"
          className="absolute inset-0 transition-[background-color] duration-[1200ms]"
          style={{ backgroundColor: activeMoment.tint }}
        />

        {/* Top Moment Navigation */}
        <div className="absolute top-[82px] sm:top-24 min-[901px]:top-[120px] left-[var(--g)] right-[var(--g)] z-[2]">
          <span className="eyebrow" style={{ color: 'var(--sd)' }}>
            A Different Rhythm
          </span>
          <div
            className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2 sm:gap-3 -mx-[var(--g)] px-[var(--g)] sm:mx-0 sm:px-0 pb-1"
            role="tablist"
            aria-label="Time of day"
          >
            {RHYTHM_MOMENTS.map((moment, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <motion.button
                  key={moment.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleMomentClick(idx)}
                  className={`shrink-0 rounded-full border px-4 sm:px-5 py-2 sm:py-2.5 text-[10.5px] sm:text-[11px] font-semibold tracking-[0.16em] uppercase cursor-pointer transition-colors duration-300 whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#F5F2EA] text-[#183D35] border-[#F5F2EA]'
                      : 'bg-transparent text-[#F5F2EA] border-[rgba(245,242,234,0.5)] hover:border-[#F5F2EA]'
                  }`}
                >
                  {moment.label}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Solar Arc + Kinetic Moment Title & Narrative */}
        <div className="relative z-[2] w-full flex flex-col min-[901px]:flex-row min-[901px]:flex-wrap justify-between items-start min-[901px]:items-end gap-4 sm:gap-8">
          <div>
            <svg
              className="w-[96px] h-[48px] sm:w-[120px] sm:h-[60px] mb-2 sm:mb-3"
              viewBox="0 0 120 60"
              aria-hidden="true"
            >
              <path
                d="M6 56A54 54 0 0 1 114 56"
                fill="none"
                stroke="#F5F2EA"
                strokeOpacity="0.5"
              />
              <circle ref={sunRef} r="4" fill="#F5F2EA" cx="6" cy="56" />
            </svg>
            <div className="overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.h2
                  key={activeMoment.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -18 }}
                  transition={{ duration: 0.55, ease: SOLERA_EASE }}
                  style={{ fontSize: 'clamp(44px, 12vw, 150px)' }}
                >
                  {activeMoment.label}
                </motion.h2>
              </AnimatePresence>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.p
              key={activeMoment.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.5, ease: SOLERA_EASE }}
              className="max-w-[36ch] font-light mt-1 sm:mt-5 text-[15px] sm:text-[17px] leading-[1.6]"
            >
              {activeMoment.description}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
