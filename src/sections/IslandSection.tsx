import {
  lazy,
  Suspense,
  useCallback,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SectionHeader } from '@/src/components/typography/SectionHeader';
import { IslandWeatherStrip } from '@/src/components/overlays/IslandWeatherStrip';
import { ISLAND_ZONES } from '@/src/data/islandZones';
import {
  MOBILE_OVERVIEW_CAMERA,
  OVERVIEW_CAMERA,
  type CameraPreset,
} from '@/src/animations/cameraAnimations';
import { SOLERA_EASE, UI_TRANSITION } from '@/src/animations/motionConfig';
import { useInView } from '@/src/hooks/useInView';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { unsplashCssVar } from '@/src/utils/media';
import shallowLagoonBg from '@/src/assets/images/shallow_lagoon_ripples_bg_1797877732304.jpg';

const LazyIslandCanvas = lazy(() =>
  import('@/src/experience/IslandCanvas').then((m) => ({
    default: m.IslandCanvas,
  })),
);

function IslandLoadingBackdrop() {
  return (
    <div className="relative h-full w-full flex flex-col items-center justify-center rounded-xl bg-[#dbecef] border border-[#183D35]/12 text-[#183D35]">
      <span className="eyebrow mb-3 text-[#7D6540]">Preparing Lagoon Scene</span>
      <p
        className="italic text-[24px] opacity-85"
        style={{ fontFamily: 'var(--serif)' }}
      >
        SOLÉRA Atoll
      </p>
    </div>
  );
}

export function IslandSection() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(viewportRef, '250px 0px');
  const reducedMotion = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);
  const [isOverview, setIsOverview] = useState(true);
  const [transitionTrigger, setTransitionTrigger] = useState(0);

  const getOverviewPreset = useCallback((): CameraPreset => {
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      return MOBILE_OVERVIEW_CAMERA;
    }
    return OVERVIEW_CAMERA;
  }, []);

  const [cameraPreset, setCameraPreset] = useState<CameraPreset>(() =>
    getOverviewPreset(),
  );

  const selectZone = useCallback((index: number) => {
    const zone = ISLAND_ZONES[index];
    setActiveIndex(index);
    setIsOverview(false);
    setCameraPreset({
      position: zone.cameraPosition,
      target: zone.cameraTarget,
    });
    setTransitionTrigger((n) => n + 1);
  }, []);

  const resetOverview = useCallback(() => {
    setIsOverview(true);
    setCameraPreset(getOverviewPreset());
    setTransitionTrigger((n) => n + 1);
  }, [getOverviewPreset]);

  const handleContainerKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectZone((activeIndex + 1) % ISLAND_ZONES.length);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectZone((activeIndex + ISLAND_ZONES.length - 1) % ISLAND_ZONES.length);
    } else if (e.key === 'Escape' && !isOverview) {
      resetOverview();
    }
  };

  const activeZone = ISLAND_ZONES[activeIndex];

  return (
    <section
      id="island"
      className="sec relative overflow-hidden text-[#183D35]"
    >
      {/* Feathered Shallow Lagoon Water Photography Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <img
          src={shallowLagoonBg}
          alt=""
          className="h-full w-full object-cover object-center opacity-80"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(245,242,234,0.72) 0%, rgba(245,242,234,0.16) 24%, rgba(245,242,234,0.14) 76%, rgba(245,242,234,0.76) 100%)',
          }}
        />
      </div>

      <div className="wrap relative z-[1]" onKeyDown={handleContainerKeyDown}>
        {/* Live Maldives Weather, Humidity & Tide Times Strip */}
        <IslandWeatherStrip />

        {/* Editorial Header */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeader
            eyebrow="Discover the Island"
            eyebrowColor="#7E6642"
            segments={[
              { text: 'Seis lugares, una ' },
              { text: 'laguna', italic: true },
            ]}
          />
          <p className="rv max-w-[38ch] text-[15px] font-light text-[#183D35]/78 pb-2">
            Explora el atolón en 3D desde el centro y selecciona cada enclave
            para descubrir sus detalles debajo.
          </p>
        </div>

        {/* Prominent Centered Three.js Interactive 3D Stage */}
        <div className="rv mt-12 mx-auto max-w-[1320px]">
          <div
            ref={viewportRef}
            className="relative w-full aspect-[4/3] min-[901px]:aspect-[21/10] min-h-[300px] sm:min-h-[380px] min-[901px]:min-h-[540px] max-h-[680px] rounded-xl shadow-[0_28px_64px_-32px_rgba(24,61,53,0.24)]"
          >
            <Suspense fallback={<IslandLoadingBackdrop />}>
              <LazyIslandCanvas
                zones={ISLAND_ZONES}
                activeIndex={activeIndex}
                onSelectZone={selectZone}
                cameraPreset={cameraPreset}
                transitionTrigger={transitionTrigger}
                isOverview={isOverview}
                onResetOverview={resetOverview}
                onUserOrbit={() => setIsOverview(false)}
                isInView={isInView}
                reducedMotion={reducedMotion}
              />
            </Suspense>
          </div>
        </div>

        {/* Zone Selector Controls Below 3D Stage */}
        <div
          className="rv mt-7 sm:mt-10 flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap justify-start sm:justify-center gap-2 sm:gap-2.5 -mx-[var(--g)] px-[var(--g)] sm:mx-0 sm:px-0 pb-1"
          role="tablist"
          aria-label="Zonas de la isla"
        >
          {ISLAND_ZONES.map((zone, idx) => {
            const isSelected = idx === activeIndex && !isOverview;
            const isPanelCurrent = idx === activeIndex;
            return (
              <motion.button
                key={zone.id}
                type="button"
                role="tab"
                aria-selected={isPanelCurrent}
                whileTap={{ scale: 0.96 }}
                onClick={() => selectZone(idx)}
                className={`shrink-0 px-4 sm:px-5 py-2.5 rounded-full border text-[10.5px] sm:text-[11px] font-semibold tracking-[0.14em] uppercase cursor-pointer transition-colors duration-300 whitespace-nowrap ${
                  isSelected || isPanelCurrent
                    ? 'bg-[#183D35] text-[#F5F2EA] border-[#183D35]'
                    : 'bg-transparent text-[#183D35] border-[#183D35]/20 hover:bg-[#183D35] hover:text-[#F5F2EA]'
                }`}
              >
                {zone.name}
              </motion.button>
            );
          })}

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={resetOverview}
            className={`shrink-0 px-4 sm:px-5 py-2.5 rounded-full border text-[10.5px] sm:text-[11px] font-semibold tracking-[0.14em] uppercase cursor-pointer transition-colors duration-300 whitespace-nowrap ${
              isOverview
                ? 'border-[#9A835E]/70 text-[#705936] bg-[#9A835E]/10'
                : 'border-[#183D35]/20 bg-transparent text-[#183D35]/78 hover:border-[#9A835E] hover:text-[#183D35]'
            }`}
          >
            Vista general
          </motion.button>
        </div>

        {/* Open Airy Active Zone Editorial Detail (No Heavy Card Box) */}
        <div className="rv mt-12 mx-auto max-w-[1180px] border-t border-[#183D35]/18 pt-10 grid grid-cols-1 min-[901px]:grid-cols-[1.15fr_1fr] gap-8 min-[901px]:gap-14 items-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeZone.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={UI_TRANSITION}
            >
              <span className="text-[11px] font-semibold tracking-[0.26em] uppercase text-[#7E6642] block mb-3">
                {activeZone.eyebrow}
              </span>
              <h3 style={{ fontSize: 'clamp(36px, 3.8vw, 56px)' }}>
                {activeZone.name}
              </h3>
              <p className="mt-4 max-w-[46ch] text-[17px] text-[#183D35]/82 font-light leading-[1.72]">
                {activeZone.description}
              </p>

              <div className="mt-7 flex items-center gap-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() =>
                    selectZone(
                      (activeIndex + ISLAND_ZONES.length - 1) %
                        ISLAND_ZONES.length,
                    )
                  }
                  aria-label="Zona anterior"
                  className="w-11 h-11 rounded-full border border-[#183D35]/28 bg-transparent text-[#183D35] cursor-pointer transition-colors hover:bg-[#183D35] hover:text-[#F5F2EA]"
                >
                  ←
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() =>
                    selectZone((activeIndex + 1) % ISLAND_ZONES.length)
                  }
                  aria-label="Siguiente zona"
                  className="w-11 h-11 rounded-full border border-[#183D35]/28 bg-transparent text-[#183D35] cursor-pointer transition-colors hover:bg-[#183D35] hover:text-[#F5F2EA]"
                >
                  →
                </motion.button>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-[#c9dfda]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeZone.id}
                initial={{ opacity: 0.25, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.25 }}
                transition={{ duration: 0.5, ease: SOLERA_EASE }}
                className="im absolute inset-0"
                style={
                  {
                    '--i': unsplashCssVar(activeZone.imageId, 1200),
                  } as CSSProperties
                }
                role="img"
                aria-label={activeZone.name}
              />
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
