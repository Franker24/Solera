import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { PHILOSOPHY_PILLARS } from '@/src/data/experiences';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { unsplashUrl } from '@/src/utils/media';

gsap.registerPlugin(ScrollTrigger);

export function PhilosophySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();
  const [activeSlide, setActiveSlide] = useState(0);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track || reducedMotion) return;

      const getDistance = () =>
        Math.max(0, track.scrollWidth - section.clientWidth);

      gsap.to(track, {
        x: () => -getDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${getDistance()}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            const total = PHILOSOPHY_PILLARS.length;
            const nextSlide = Math.min(
              total - 1,
              Math.floor(self.progress * total + 0.001),
            );
            setActiveSlide(nextSlide);
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${Math.max(
                0.08,
                self.progress,
              )})`;
            }
          },
        },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  if (reducedMotion) {
    return (
      <section
        id="philosophy"
        className="bg-[#183D35] text-[#F5F2EA] border-b border-[rgba(245,242,234,0.14)]"
      >
        <div className="px-[var(--g)] pt-20 pb-10">
          <span className="eyebrow text-[#D8CDBA]">Our Philosophy</span>
          <h2>
            Construir <em>con</em> el lugar
          </h2>
        </div>

        <div className="flex flex-col">
          {PHILOSOPHY_PILLARS.map((pillar, idx) => (
            <article
              key={pillar.id}
              className="relative min-h-[70vh] w-full overflow-hidden flex items-end"
              style={{ padding: '4rem var(--g)' }}
            >
              <img
                src={unsplashUrl(pillar.imageId, 1600)}
                alt={pillar.title}
                className="absolute inset-0 w-full h-full object-cover z-[1] brightness-[0.65]"
                loading="lazy"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[1]"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(24,61,53,0.2) 0%, rgba(18,46,40,0.78) 100%)',
                }}
              />
              <div className="relative z-[2] max-w-[650px]">
                <span className="block text-[11px] font-semibold tracking-[0.28em] uppercase text-[#D8CDBA] mb-3">
                  0{idx + 1} / Our Philosophy
                </span>
                <h3
                  style={{
                    fontFamily: 'var(--serif)',
                    fontSize: 'clamp(36px, 5vw, 72px)',
                    lineHeight: 1.05,
                  }}
                >
                  {pillar.title}
                </h3>
                <p className="mt-4 text-[18px] font-light text-[#F5F2EA]/90 max-w-[44ch]">
                  {pillar.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      id="philosophy"
      ref={sectionRef}
      aria-label="Our Philosophy — Construir con el lugar"
      className="horizontal-wrapper relative w-full h-[100svh] min-h-[600px] overflow-hidden flex items-stretch bg-[#183D35] text-[#F5F2EA]"
    >
      {/* Persistent Pinned Section Header & Scroll Progress */}
      <div className="pointer-events-none absolute top-[68px] sm:top-[clamp(76px,10vh,104px)] inset-x-0 px-[var(--g)] z-10 flex flex-wrap items-end justify-between gap-3 sm:gap-4">
        <div>
          <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.26em] uppercase text-[#D8CDBA] block mb-1.5 sm:mb-2">
            Our Philosophy
          </span>
          <h2
            className="text-[#F5F2EA]"
            style={{ fontSize: 'clamp(24px, 4.2vw, 48px)', lineHeight: 1 }}
          >
            Construir <em>con</em> el lugar
          </h2>
        </div>

        <div className="flex items-center gap-4 pb-1">
          <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#D8CDBA] tabular-nums">
            0{activeSlide + 1} / 0{PHILOSOPHY_PILLARS.length}
          </span>
          <div className="w-24 sm:w-32 h-[1.5px] bg-[rgba(245,242,234,0.22)] overflow-hidden">
            <span
              ref={progressBarRef}
              className="block h-full w-full bg-[#D8CDBA] origin-left"
              style={{ transform: 'scaleX(0.08)' }}
            />
          </div>
        </div>
      </div>

      {/* Horizontal GSAP Scrubbed Track */}
      <div
        ref={trackRef}
        id="horizontal-track"
        className="horizontal-track flex h-full w-max will-change-transform"
      >
        {PHILOSOPHY_PILLARS.map((pillar, idx) => (
            <article
            key={pillar.id}
            className="h-panel relative w-[100vw] h-full shrink-0 overflow-hidden flex items-end pb-12 sm:pb-[clamp(3rem,7vw,5.5rem)]"
            style={{ paddingLeft: 'var(--g)', paddingRight: 'var(--g)', paddingTop: 'clamp(3rem, 7vw, 5.5rem)' }}
          >
            <img
              src={unsplashUrl(pillar.imageId, 1800)}
              alt={pillar.title}
              className="absolute inset-0 w-full h-full object-cover z-[1] brightness-[0.65] transition-transform duration-700"
              loading="eager"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[1]"
              style={{
                background:
                  'linear-gradient(180deg, rgba(24,61,53,0.42) 0%, rgba(24,61,53,0.08) 45%, rgba(16,42,36,0.82) 100%)',
              }}
            />

            <div className="h-panel-content relative z-[2] max-w-[660px] text-[#F5F2EA]">
              <span className="inline-block text-[10.5px] sm:text-[11px] font-semibold tracking-[0.26em] uppercase text-[#D8CDBA] mb-3 sm:mb-4">
                0{idx + 1} / Our Philosophy
              </span>
              <h3
                style={{
                  fontFamily: 'var(--serif)',
                  fontSize: 'clamp(32px, 6vw, 82px)',
                  lineHeight: 1.04,
                }}
              >
                {pillar.title}
              </h3>
              <p className="mt-3 sm:mt-4 text-[clamp(15px,1.45vw,20px)] font-light text-[#F5F2EA]/90 max-w-[44ch] leading-[1.62]">
                {pillar.description}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
