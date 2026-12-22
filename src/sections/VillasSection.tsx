import { useState, type CSSProperties, type MouseEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SectionHeader } from '@/src/components/typography/SectionHeader';
import { BlurTextReveal } from '@/src/components/typography/BlurTextReveal';
import { VILLA_CATEGORIES } from '@/src/data/villas';
import { scrollToHash } from '@/src/animations/scrollAnimations';
import { SOLERA_EASE, UI_TRANSITION } from '@/src/animations/motionConfig';
import { unsplashCssVar } from '@/src/utils/media';

export function VillasSection() {
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [imageIndex, setImageIndex] = useState(0);

  const activeCategory = VILLA_CATEGORIES[categoryIndex];
  const activeImageId = activeCategory.images[imageIndex];

  const handleCategorySelect = (index: number) => {
    setCategoryIndex(index);
    setImageIndex(0);
  };

  const handlePrevImage = () => {
    const total = activeCategory.images.length;
    setImageIndex((prev) => (prev + total - 1) % total);
  };

  const handleNextImage = () => {
    const total = activeCategory.images.length;
    setImageIndex((prev) => (prev + 1) % total);
  };

  const handleEnquireClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    scrollToHash('#escape');
  };

  return (
    <section
      id="sanctuaries"
      className="sec relative overflow-x-clip bg-transparent text-[#153832]"
    >
      <div className="mx-auto max-w-[1520px] relative z-[1]">
        {/* Editorial Header + Floating Category Tabs */}
        <div className="flex flex-col min-[901px]:flex-row min-[901px]:items-end justify-between gap-6 min-[901px]:gap-10">
          <SectionHeader
            eyebrow="Private Sanctuaries"
            eyebrowColor="#7D6540"
            segments={[{ text: 'Un lugar ' }, { text: 'propio', italic: true }]}
          />

          <div
            className="rv flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-6 sm:gap-8 min-[901px]:gap-10 -mx-[var(--g)] px-[var(--g)] sm:mx-0 sm:px-0 pb-2"
            role="tablist"
            aria-label="Categorías de alojamiento"
          >
            {VILLA_CATEGORIES.map((category, idx) => {
              const isSelected = idx === categoryIndex;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleCategorySelect(idx)}
                  className={`relative shrink-0 bg-transparent border-0 pb-2.5 cursor-pointer transition-colors duration-300 whitespace-nowrap ${
                    isSelected
                      ? 'text-[#153832]'
                      : 'text-[#153832]/40 hover:text-[#153832]/78'
                  }`}
                  style={{
                    fontFamily: 'var(--serif)',
                    fontSize: 'clamp(22px, 2.3vw, 34px)',
                  }}
                >
                  {category.name}
                  {isSelected ? (
                    <motion.span
                      layoutId="villa-active-tab-line"
                      transition={{ duration: 0.45, ease: SOLERA_EASE }}
                      className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#9A835E]"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Heroic Borderless Full-Width Editorial Sanctuary Frame */}
        <div className="rv group relative mt-8 sm:mt-10 aspect-[4/3] sm:aspect-[16/10] min-[901px]:aspect-[21/9.6] min-h-[300px] sm:min-h-[420px] min-[901px]:min-h-[540px] max-h-[720px] w-full overflow-hidden rounded-[22px] sm:rounded-[28px] bg-transparent">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeCategory.id}-${imageIndex}`}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.72, ease: SOLERA_EASE }}
              className="im absolute inset-0 transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:scale-[1.03]"
              style={
                {
                  '--i': unsplashCssVar(activeImageId, 2000),
                } as CSSProperties
              }
              role="img"
              aria-label={`${activeCategory.name} — vista ${imageIndex + 1}`}
            />
          </AnimatePresence>

          {/* Measured bottom scrim for effortless contrast */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(12,35,30,0.06) 0%, rgba(12,35,30,0.0) 42%, rgba(10,30,25,0.78) 100%)',
            }}
          />

          {/* Overlay Caption, Counter & Glass Navigation Controls */}
          <div className="relative z-10 flex h-full w-full flex-col justify-between p-5 sm:p-8 min-[901px]:p-10 text-[#F5F2EA]">
            <div className="flex items-center justify-between">
              <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.26em] uppercase text-[#F5F2EA]/92 drop-shadow-[0_2px_10px_rgba(10,30,25,0.45)]">
                Maldives · Private Sanctuary
              </span>
              <span className="text-[11px] sm:text-[12px] font-medium tracking-[0.22em] tabular-nums text-[#F5F2EA]/92 drop-shadow-[0_2px_10px_rgba(10,30,25,0.45)]">
                0{imageIndex + 1} / 0{activeCategory.images.length}
              </span>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCategory.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.45, ease: SOLERA_EASE }}
                >
                  <h3
                    className="leading-[0.98] text-[#F5F2EA]"
                    style={{
                      fontFamily: 'var(--serif)',
                      fontSize: 'clamp(34px, 5vw, 72px)',
                    }}
                  >
                    {activeCategory.name}
                  </h3>
                </motion.div>
              </AnimatePresence>

              <div className="flex items-center gap-2.5">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={handlePrevImage}
                  aria-label="Imagen anterior"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#F5F2EA]/40 bg-[#102d27]/45 backdrop-blur-md text-[#F5F2EA] cursor-pointer transition-colors duration-300 hover:bg-[#F5F2EA] hover:text-[#153832]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={handleNextImage}
                  aria-label="Siguiente imagen"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#F5F2EA]/40 bg-[#102d27]/45 backdrop-blur-md text-[#F5F2EA] cursor-pointer transition-colors duration-300 hover:bg-[#F5F2EA] hover:text-[#153832]"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        {/* Open Airy Editorial Strip Floating Directly Over the Sand (No Boxes) */}
        <div className="rv mt-8 sm:mt-10 grid grid-cols-1 min-[901px]:grid-cols-[1.1fr_1.4fr] gap-8 min-[901px]:gap-14 items-start border-t border-[#153832]/15 pt-7 sm:pt-9">
          {/* Left: Narrative + Minimal Thumbnail Previews */}
          <div className="space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={UI_TRANSITION}
              >
                <BlurTextReveal
                  text={activeCategory.description}
                  className="max-w-[46ch] text-[16px] sm:text-[17px] font-light leading-[1.72] text-[#153832]/86"
                  wordDelay={0.018}
                />
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
              {activeCategory.images.map((imgId, idx) => {
                const activeThumb = idx === imageIndex;
                return (
                  <button
                    key={`${activeCategory.id}-thumb-${idx}`}
                    type="button"
                    onClick={() => setImageIndex(idx)}
                    aria-label={`Ver imagen ${idx + 1} de ${activeCategory.name}`}
                    className={`relative h-14 w-20 sm:h-16 sm:w-24 shrink-0 overflow-hidden rounded-[12px] cursor-pointer border-0 transition-all duration-300 ${
                      activeThumb
                        ? 'opacity-100 ring-2 ring-[#9A835E] ring-offset-2 ring-offset-transparent scale-[1.03]'
                        : 'opacity-58 hover:opacity-100'
                    }`}
                  >
                    <div
                      className="im absolute inset-0"
                      style={{ '--i': unsplashCssVar(imgId, 420) } as CSSProperties}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Hairline Architectural Specs + CTA */}
          <div className="flex flex-col justify-between gap-7">
            <AnimatePresence mode="wait">
              <motion.dl
                key={activeCategory.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="grid grid-cols-1 sm:grid-cols-2 min-[1180px]:grid-cols-3 gap-x-8 gap-y-5"
              >
                {activeCategory.specs.map((spec, idx) => (
                  <motion.div
                    key={spec.label}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.4,
                      delay: idx * 0.055,
                      ease: SOLERA_EASE,
                    }}
                    className="border-l border-[#9A835E]/45 pl-4 py-0.5"
                  >
                    <dt className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#7D6540] mb-1.5">
                      {spec.label}
                    </dt>
                    <dd
                      className="text-[20px] sm:text-[22px] leading-[1.2] text-[#153832] tabular-nums"
                      style={{ fontFamily: 'var(--serif)' }}
                    >
                      {spec.value}
                    </dd>
                  </motion.div>
                ))}
              </motion.dl>
            </AnimatePresence>

            <div>
              <a
                href="#escape"
                onClick={handleEnquireClick}
                className="group inline-flex items-center gap-2 border-b border-[#9A835E] pb-1.5 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#153832] transition-all duration-300 hover:tracking-[0.26em] hover:text-[#7D6540]"
              >
                <span>Solicitar {activeCategory.name}</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
