import type { CSSProperties, MouseEvent } from 'react';
import { SectionHeader } from '@/src/components/typography/SectionHeader';
import { BlurTextReveal } from '@/src/components/typography/BlurTextReveal';
import { scrollToHash } from '@/src/animations/scrollAnimations';
import { unsplashCssVar } from '@/src/utils/media';

export function EscapeSection() {
  const handleExploreClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    scrollToHash('#island');
  };

  return (
    <section id="escape-art" className="sec overflow-x-clip">
      <div className="wrap grid grid-cols-1 min-[901px]:grid-cols-12 gap-7 min-[901px]:gap-6 items-start">
        <div className="min-[901px]:col-[1/6]">
          <SectionHeader
            eyebrow="The Art of Escape"
            segments={[
              { text: 'Leave the world ' },
              { text: 'behind', italic: true },
            ]}
            withTide
          />
          <BlurTextReveal
            text="Una isla, una laguna y nadie más. SOLÉRA reúne unas pocas residencias entre el arrecife y la palmeras, con el ritmo que marca el mar."
            className="lead rv"
            wordDelay={0.018}
          />
        </div>

        {/* Panoramic Shoreline Photo with Sunlit Sheen & Slow Zoom Hover */}
        <figure
          className="pano group rv m-0 min-[901px]:col-[6/13] min-[901px]:-mr-[var(--g)] relative overflow-hidden rounded-[16px] min-[901px]:rounded-r-none min-[901px]:rounded-l-[18px] shadow-[0_24px_56px_-28px_rgba(24,61,53,0.28)] transition-all duration-700 ease-[cubic-bezier(0.22,0.61,0.36,1)] hover:shadow-[0_32px_68px_-26px_rgba(24,61,53,0.38)]"
          style={{
            height: 'clamp(260px, 34vw, 520px)',
          }}
        >
          <div
            className="im px absolute inset-x-0 -top-[8%] -bottom-[8%] transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,0.61,0.36,1)] will-change-transform group-hover:scale-[1.06] group-hover:brightness-[1.04] group-hover:saturate-[1.06]"
            data-s="8"
            style={
              {
                '--i': unsplashCssVar('1507525428034-b723cf961d3e', 2000),
              } as CSSProperties
            }
            role="img"
            aria-label="Costa de arena blanca y aguas turquesas en SOLÉRA"
          />
          {/* Sunlit diagonal sheen sweep on hover */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/22 to-transparent skew-x-[-20deg] transition-transform duration-[1000ms] ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:translate-x-[135%]"
          />
          {/* Soft hover caption & inner hairline frame */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-[10px] border border-[#F5F2EA]/0 transition-all duration-700 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:border-[#F5F2EA]/40"
          />
          <figcaption className="pointer-events-none absolute bottom-5 left-6 z-[2] text-[10px] font-semibold tracking-[0.26em] uppercase text-[#F5F2EA] opacity-0 translate-y-2 transition-all duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:opacity-95 group-hover:translate-y-0 drop-shadow-[0_2px_8px_rgba(12,34,29,0.5)]">
            Laguna Norte · Arena de coral
          </figcaption>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#122f29]/50 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        </figure>

        {/* Secondary Overlapping Palm Shore Portrait with Lift, Zoom & Frame Reveal */}
        <figure className="sm group rv m-0 w-[82%] max-w-[330px] ml-auto min-[901px]:ml-0 min-[901px]:max-w-none min-[901px]:w-full min-[901px]:col-[3/6] min-[901px]:row-start-2 -mt-12 min-[901px]:-mt-12 aspect-[4/5] relative overflow-hidden rounded-[12px] border-[6px] min-[901px]:border-[10px] border-[#F5F2EA] shadow-[0_24px_50px_-24px_rgba(24,61,53,0.32)] transition-all duration-700 ease-[cubic-bezier(0.22,0.61,0.36,1)] hover:-translate-y-2 hover:shadow-[0_36px_64px_-24px_rgba(24,61,53,0.42)]">
          <div
            className="im px absolute inset-x-0 -top-[6%] -bottom-[6%] transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,0.61,0.36,1)] will-change-transform group-hover:scale-[1.07] group-hover:brightness-[1.04]"
            data-s="-5"
            style={
              {
                '--i': unsplashCssVar('1573843981267-be1999ff37cd', 900),
              } as CSSProperties
            }
            role="img"
            aria-label="Palmeras junto a la orilla en una playa tranquila"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-[-20deg] transition-transform duration-[950ms] ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:translate-x-[145%]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-[6px] border border-[#F5F2EA]/0 transition-all duration-700 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:border-[#F5F2EA]/45"
          />
          <figcaption className="pointer-events-none absolute bottom-4 left-4 right-4 z-[2] text-[10px] font-semibold tracking-[0.24em] uppercase text-[#F5F2EA] opacity-0 translate-y-2 transition-all duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:opacity-95 group-hover:translate-y-0 drop-shadow-[0_2px_8px_rgba(12,34,29,0.55)]">
            Orilla del arrecife
          </figcaption>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#122f29]/55 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        </figure>

        <div className="rv min-[901px]:col-[7/12] min-[901px]:row-start-2 pt-2 min-[901px]:pt-6 text-[rgba(24,61,53,0.78)]">
          <BlurTextReveal
            text="Cada villa mira al agua y no a otra villa. Se llega en lancha, se camina descalzo y el día se ordena según la luz."
            wordDelay={0.016}
          />
          <div className="mt-6">
            <a
              className="solera-link text-[#183D35]"
              href="#island"
              onClick={handleExploreClick}
            >
              Explore the island
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
