import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';
import { SplitTextReveal } from '@/src/components/typography/SplitTextReveal';
import { RESORT_EXPERIENCES } from '@/src/data/experiences';
import { scrollToHash } from '@/src/animations/scrollAnimations';
import { SOLERA_EASE } from '@/src/animations/motionConfig';
import { unsplashUrl } from '@/src/utils/media';

gsap.registerPlugin(ScrollTrigger);

export function ExperiencesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 520);
    return () => window.clearTimeout(timer);
  }, [expandedIndex]);

  const handleTogglePanel = (idx: number) => {
    setExpandedIndex((prev) => (prev === idx ? null : idx));
  };

  const handleEnquireClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.stopPropagation();
    e.preventDefault();
    scrollToHash('#escape');
  };

  const handleClose = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setExpandedIndex(null);
  };

  return (
    <section
      id="beyond"
      ref={sectionRef}
      className="sec relative overflow-hidden bg-transparent text-[#153832]"
    >
      <div className="wrap relative z-[1]">
        {/* Editorial Header */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-[740px]">
            <span className="eyebrow" style={{ color: '#7D6540' }}>
              Beyond the Island
            </span>

            <SplitTextReveal
              segments={[
                { text: 'Cuatro formas de ' },
                { text: 'salir', italic: true },
              ]}
              as="h2"
            />
          </div>

          <p className="max-w-[40ch] text-[15px] min-[901px]:text-[16px] font-light leading-[1.7] text-[#153832]/82 pb-2">
            Selecciona cualquier experiencia para abrirla sobre la arena:
            arrecifes vivos, cenas sobre el agua, rituales en silencio e islotes
            sin huellas.
          </p>
        </div>

        {/* Fully Immersive, Fluid, Borderless Transparent Floating Layout Cards */}
        <div
          className="mt-9 sm:mt-14 flex flex-col min-[901px]:flex-row gap-4 sm:gap-5 min-[901px]:h-[clamp(500px,68vh,680px)] bg-transparent"
          role="list"
          aria-label="Experiencias fuera de la isla"
        >
          {RESORT_EXPERIENCES.map((exp, idx) => {
            const isOpen = expandedIndex === idx;
            const hasSelection = expandedIndex !== null;

            return (
              <motion.article
                key={exp.title}
                role="listitem"
                onClick={() => handleTogglePanel(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleTogglePanel(idx);
                  } else if (e.key === 'Escape' && isOpen) {
                    setExpandedIndex(null);
                  }
                }}
                tabIndex={0}
                aria-expanded={isOpen}
                whileHover={isOpen ? undefined : { y: -4 }}
                transition={{ duration: 0.45, ease: SOLERA_EASE }}
                style={{
                  flex: isOpen ? '3.8 1 0%' : hasSelection ? '0.9 1 0%' : '1 1 0%',
                }}
                className={`group relative overflow-hidden rounded-[22px] sm:rounded-[26px] border-0 bg-transparent shadow-none cursor-pointer select-none min-w-0 min-[901px]:h-full transition-[flex-grow,min-height,opacity] duration-700 ease-[cubic-bezier(0.22,0.61,0.36,1)] focus-visible:outline-2 focus-visible:outline-[#9A835E] focus-visible:outline-offset-4 ${
                  isOpen
                    ? 'min-h-[400px] sm:min-h-[460px] min-[901px]:min-h-0 opacity-100'
                    : hasSelection
                      ? 'min-h-[96px] sm:min-h-[120px] min-[901px]:min-h-0 opacity-82 hover:opacity-100'
                      : 'min-h-[240px] sm:min-h-[290px] min-[901px]:min-h-0 opacity-100'
                }`}
              >
                {/* Full-Bleed Borderless Experience Photograph Floating Over Sand */}
                <div className="relative h-full w-full overflow-hidden rounded-[26px]">
                  <img
                    src={unsplashUrl(exp.imageId, 1600)}
                    alt={exp.title}
                    referrerPolicy="no-referrer"
                    loading="eager"
                    className={`absolute inset-0 h-full w-full object-cover transition-transform duration-1000 ease-[cubic-bezier(0.22,0.61,0.36,1)] ${
                      isOpen ? 'scale-[1.03]' : 'scale-100 group-hover:scale-[1.06]'
                    }`}
                  />

                  {/* Subtle Measured Bottom Contrast Scrim — No Hard Edges */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                    style={{
                      background: isOpen
                        ? 'linear-gradient(180deg, rgba(10,32,27,0.12) 0%, rgba(10,32,27,0.08) 38%, rgba(10,32,27,0.84) 100%)'
                        : 'linear-gradient(180deg, rgba(10,32,27,0.0) 0%, rgba(10,32,27,0.18) 50%, rgba(10,32,27,0.78) 100%)',
                    }}
                  />

                  {/* Discreet Close Control When Expanded */}
                  <AnimatePresence>
                    {isOpen ? (
                      <motion.button
                        key="close-btn"
                        type="button"
                        onClick={handleClose}
                        aria-label={`Cerrar ${exp.title}`}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.3, ease: SOLERA_EASE }}
                        className="absolute top-5 right-5 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F2EA]/86 text-[#153832] cursor-pointer transition-colors duration-200 hover:bg-[#FFFFFF]"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </motion.button>
                    ) : null}
                  </AnimatePresence>

                  {/* Fluid Narrative Content Floating Directly Over Photography */}
                  <div className="relative z-10 flex h-full w-full flex-col justify-end p-5 sm:p-6 min-[901px]:p-8 text-[#F5F2EA]">
                    <span
                      className={`block text-[11px] font-semibold tracking-[0.24em] uppercase text-[#E2D4BA] mb-2 transition-opacity duration-300 ${
                        hasSelection && !isOpen ? 'min-[901px]:opacity-0' : 'opacity-100'
                      }`}
                    >
                      {exp.detailLabel}
                      {isOpen ? ' · Maldives' : ''}
                    </span>

                    <h3
                      className={`leading-[1.02] text-[#F5F2EA] transition-all duration-500 ${
                        hasSelection && !isOpen
                          ? 'text-[26px] min-[901px]:text-[24px]'
                          : 'text-[32px] min-[901px]:text-[clamp(28px,2.4vw,40px)]'
                      } ${isOpen ? 'min-[901px]:text-[clamp(40px,3.8vw,58px)]' : ''}`}
                      style={{ fontFamily: 'var(--serif)' }}
                    >
                      {exp.title}
                    </h3>

                    <AnimatePresence mode="wait">
                      {isOpen ? (
                        <motion.div
                          key="expanded-copy"
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{ duration: 0.45, delay: 0.12, ease: SOLERA_EASE }}
                          className="mt-4 flex flex-col min-[901px]:flex-row min-[901px]:items-end justify-between gap-6"
                        >
                          <p className="max-w-[56ch] text-[15px] min-[901px]:text-[17px] font-light leading-[1.7] text-[#F5F2EA]/92">
                            {exp.fullDescription}
                          </p>

                          <a
                            href="#escape"
                            onClick={handleEnquireClick}
                            className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#F5F2EA] text-[#153832] text-[11px] font-semibold tracking-[0.2em] uppercase transition-colors duration-300 hover:bg-[#9A835E] hover:text-[#FFFFFF] whitespace-nowrap"
                          >
                            <span>Solicitar experiencia</span>
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        </motion.div>
                      ) : (
                        <motion.p
                          key="preview-copy"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: hasSelection ? 0 : 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className={`mt-2.5 max-w-[34ch] text-[14px] font-light leading-[1.55] text-[#F5F2EA]/88 ${
                            hasSelection ? 'hidden min-[901px]:block pointer-events-none h-0 overflow-hidden mt-0' : ''
                          }`}
                        >
                          {exp.description}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
