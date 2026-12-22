import { useState } from 'react';
import { RefreshCw, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  useMaldivesMarineWeather,
  type WeatherKind,
} from '@/src/hooks/useMaldivesMarineWeather';
import { SOLERA_EASE } from '@/src/animations/motionConfig';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';

function AnimatedWeatherGlyph({
  kind,
  isDay,
  reducedMotion,
  size = 18,
}: {
  kind: WeatherKind;
  isDay: boolean;
  reducedMotion: boolean;
  size?: number;
}) {
  if (kind === 'clear' && isDay) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="text-[#E6D8BA] shrink-0"
      >
        <motion.g
          animate={reducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
          style={{ originX: '12px', originY: '12px' }}
        >
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="12"
              y1="2"
              x2="12"
              y2="4.4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              transform={`rotate(${deg} 12 12)`}
            />
          ))}
        </motion.g>
        <motion.circle
          cx="12"
          cy="12"
          r="4.2"
          fill="currentColor"
          fillOpacity="0.25"
          stroke="currentColor"
          strokeWidth="1.5"
          animate={reducedMotion ? undefined : { scale: [1, 1.12, 1], opacity: [0.85, 1, 0.85] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>
    );
  }

  if (!isDay && (kind === 'clear' || kind === 'partly-cloudy')) {
    return (
      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="text-[#E6D8BA] shrink-0"
        animate={reducedMotion ? undefined : { rotate: [-6, 6, -6], y: [-0.8, 0.8, -0.8] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M20.2 14.5A8 8 0 0 1 9.5 3.8a8.2 8.2 0 1 0 10.7 10.7Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.svg>
    );
  }

  if (kind === 'rain' || kind === 'storm') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="text-[#E6D8BA] shrink-0"
      >
        <motion.path
          d="M6.5 15h10.2a3.5 3.5 0 0 0 .4-6.98 5 5 0 0 0-9.6-1.1A3.8 3.8 0 0 0 6.5 15Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
          animate={reducedMotion ? undefined : { x: [-1, 1, -1] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        />
        {[9, 12.5, 16].map((x, idx) => (
          <motion.line
            key={x}
            x1={x}
            y1="17"
            x2={x - 1}
            y2="20.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            animate={
              reducedMotion
                ? undefined
                : { opacity: [0.15, 1, 0.15], y: [-0.5, 2.5, -0.5] }
            }
            transition={{
              duration: 1.15,
              delay: idx * 0.25,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="text-[#E6D8BA] shrink-0"
    >
      <motion.circle
        cx="9"
        cy="9"
        r="3.2"
        stroke="currentColor"
        strokeWidth="1.4"
        animate={reducedMotion ? undefined : { opacity: [0.65, 1, 0.65], scale: [0.96, 1.06, 0.96] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.path
        d="M7 17.5h9.5a3.2 3.2 0 0 0 .4-6.38 4.6 4.6 0 0 0-8.8-1A3.5 3.5 0 0 0 7 17.5Z"
        fill="#183D35"
        fillOpacity="0.45"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
        animate={reducedMotion ? undefined : { x: [-1.8, 1.8, -1.8] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
      />
    </svg>
  );
}

function AnimatedWindGlyph({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="text-[#E6D8BA] shrink-0"
    >
      <motion.path
        d="M3 9h12.5a2.5 2.5 0 1 0-2.5-2.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        animate={reducedMotion ? undefined : { x: [-2, 2, -2], opacity: [0.65, 1, 0.65] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.path
        d="M3 13.5h15.5a2.5 2.5 0 1 1-2.5 2.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        animate={reducedMotion ? undefined : { x: [2, -2, 2], opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      />
    </svg>
  );
}

function AnimatedWaveGlyph({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <svg
      width="18"
      height="16"
      viewBox="0 0 24 16"
      fill="none"
      aria-hidden="true"
      className="text-[#8FC0B2] shrink-0 overflow-hidden"
    >
      <motion.path
        d="M-8 6c2.5-2.2 5.5-2.2 8 0s5.5 2.2 8 0 5.5-2.2 8 0 5.5 2.2 8 0 5.5-2.2 8 0"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        animate={reducedMotion ? undefined : { x: [0, 8] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
      />
      <motion.path
        d="M-8 11.5c2.5-2 5.5-2 8 0s5.5 2 8 0 5.5-2 8 0 5.5 2 8 0 5.5-2 8 0"
        stroke="#E6D8BA"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.88"
        animate={reducedMotion ? undefined : { x: [8, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
      />
    </svg>
  );
}

function TideCurveSparkline({
  values,
  reducedMotion,
}: {
  values: number[];
  reducedMotion: boolean;
}) {
  if (!values.length) return null;
  const width = 188;
  const height = 42;
  const min = Math.min(...values, -0.35);
  const max = Math.max(...values, 0.45);
  const range = Math.max(0.2, max - min);

  const pts = values.map((v, i) => {
    const x = (i / Math.max(1, values.length - 1)) * (width - 12) + 6;
    const y = height - 7 - ((v - min) / range) * (height - 14);
    return { x, y };
  });

  const pathD = pts
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const areaD = `${pathD} L ${pts[pts.length - 1].x.toFixed(1)} ${height} L ${pts[0].x.toFixed(1)} ${height} Z`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      aria-hidden="true"
      className="overflow-visible max-w-full"
    >
      <defs>
        <linearGradient id="tideAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8FC0B2" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#8FC0B2" stopOpacity="0" />
        </linearGradient>
      </defs>
      <line
        x1="0"
        y1={height / 2}
        x2={width}
        y2={height / 2}
        stroke="rgba(245,242,234,0.16)"
        strokeDasharray="2 4"
      />
      <motion.path
        d={areaD}
        fill="url(#tideAreaGrad)"
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.2 }}
      />
      <motion.path
        d={pathD}
        stroke="#8FC0B2"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reducedMotion ? false : { pathLength: 0, opacity: 0.3 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1, ease: SOLERA_EASE }}
      />
      {/* Gentle breathing current-time beacon */}
      {pts[0] && !reducedMotion ? (
        <motion.circle
          cx={pts[0].x}
          cy={pts[0].y}
          r="3.2"
          fill="none"
          stroke="#E6D8BA"
          strokeWidth="1.2"
          animate={{ r: [3.2, 8.5], opacity: [0.8, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
        />
      ) : null}
      {pts.map((pt, idx) => (
        <circle
          key={idx}
          cx={pt.x}
          cy={pt.y}
          r={idx === 0 ? 3.2 : 2.1}
          fill={idx === 0 ? '#E6D8BA' : '#8FC0B2'}
        />
      ))}
    </svg>
  );
}

export function MaldivesConditionsWidget() {
  const data = useMaldivesMarineWeather();
  const reducedMotion = useReducedMotion();
  const [expanded, setExpanded] = useState(false);

  const formattedTide = `${data.tideHeightM >= 0 ? '+' : ''}${data.tideHeightM.toFixed(2)} m · ${data.tideTrend}`;

  return (
    <motion.aside
      aria-label="Live Maldives weather and tide conditions"
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.85, delay: 0.25, ease: SOLERA_EASE }}
      className="hero-content-item relative z-[3] mb-auto pt-[78px] sm:pt-[94px] min-[901px]:pt-[106px] text-[#F5F2EA]"
    >
      <div className="relative overflow-hidden rounded-[18px] sm:rounded-none border border-[rgba(245,242,234,0.18)] sm:border-x-0 sm:border-t-0 sm:border-b sm:border-[rgba(245,242,234,0.22)] bg-[rgba(16,42,36,0.38)] sm:bg-transparent backdrop-blur-md sm:backdrop-blur-none px-3.5 py-3 sm:px-0 sm:py-0 sm:pb-3.5">
        {/* Subtle Animated Horizon Breeze Shimmer Gliding Across Bottom Hairline */}
        {!reducedMotion ? (
          <motion.span
            aria-hidden="true"
            animate={{ x: ['-100%', '220%'] }}
            transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1.5 }}
            className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] w-1/2 bg-gradient-to-r from-transparent via-[#E6D8BA]/80 to-transparent"
          />
        ) : null}

        {/* Primary Row: Location / Clock / Actions on mobile + full inline bar on desktop */}
        <div className="flex flex-col min-[901px]:flex-row min-[901px]:items-center justify-between gap-2.5 sm:gap-3 text-[10px] sm:text-[11px] font-medium tracking-[0.15em] uppercase">
          {/* Top Mobile Row: Location + Clock + Controls */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <motion.span
                animate={reducedMotion ? undefined : { opacity: [0.85, 1, 0.85] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                className="text-[#E6D8BA] truncate"
              >
                {data.locationLabel}
              </motion.span>
              <span aria-hidden="true" className="opacity-40">
                /
              </span>
              <span className="opacity-75 hidden md:inline">{data.coordinates}</span>
              <span aria-hidden="true" className="opacity-40 hidden md:inline">
                /
              </span>
              <span className="tabular-nums text-[#F5F2EA] shrink-0">
                {data.localTime} MVT
              </span>
            </div>

            {/* Mobile Controls aligned neatly top-right */}
            <div className="flex min-[901px]:hidden items-center gap-1.5 shrink-0">
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={data.refresh}
                aria-label="Sync live Maldives weather"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[rgba(245,242,234,0.3)] bg-[rgba(24,61,53,0.52)] text-[#F5F2EA] cursor-pointer hover:bg-[#F5F2EA] hover:text-[#183D35] transition-colors"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${data.isSyncing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => setExpanded((prev) => !prev)}
                aria-expanded={expanded}
                className="inline-flex items-center gap-1 px-2.5 h-8 rounded-full border border-[rgba(245,242,234,0.3)] bg-[rgba(24,61,53,0.52)] text-[9.5px] font-semibold tracking-[0.14em] uppercase text-[#F5F2EA] cursor-pointer hover:bg-[#F5F2EA] hover:text-[#183D35] transition-colors"
              >
                <span>6h</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform duration-300 ${
                    expanded ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </motion.button>
            </div>
          </div>

          {/* Animated Telemetry Readout + Desktop Controls */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-2 tabular-nums pt-2 border-t border-[rgba(245,242,234,0.12)] min-[901px]:pt-0 min-[901px]:border-t-0">
            <motion.span
              whileHover={reducedMotion ? undefined : { y: -1.5 }}
              transition={{ duration: 0.25 }}
              className="inline-flex items-center gap-1.5 sm:gap-2"
            >
              <AnimatedWeatherGlyph
                kind={data.weatherKind}
                isDay={data.isDay}
                reducedMotion={reducedMotion}
              />
              <AnimatePresence mode="wait">
                <motion.span
                  key={`${data.temperatureC}-${data.conditionLabel}`}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.35 }}
                  className="truncate"
                >
                  {data.temperatureC}°C {data.conditionLabel}
                </motion.span>
              </AnimatePresence>
            </motion.span>

            <span aria-hidden="true" className="opacity-35 hidden sm:inline">
              ·
            </span>

            <motion.span
              whileHover={reducedMotion ? undefined : { y: -1.5 }}
              transition={{ duration: 0.25 }}
              className="inline-flex items-center gap-1.5 justify-end sm:justify-start"
            >
              <AnimatedWindGlyph reducedMotion={reducedMotion} />
              <span>
                {data.windDirection} {data.windKmh} km/h
              </span>
            </motion.span>

            <span aria-hidden="true" className="opacity-35 hidden md:inline">
              ·
            </span>

            <motion.span
              whileHover={reducedMotion ? undefined : { y: -1.5 }}
              transition={{ duration: 0.25 }}
              className="col-span-2 inline-flex items-center gap-2 pt-0.5 sm:pt-0"
            >
              <AnimatedWaveGlyph reducedMotion={reducedMotion} />
              <span className="truncate">
                Tide {formattedTide} · Sea {data.seaTempC}°C
              </span>
            </motion.span>

            {/* Desktop Controls */}
            <div className="hidden min-[901px]:flex items-center gap-1.5 ml-1">
              <motion.button
                type="button"
                whileHover={reducedMotion ? undefined : { rotate: 45, scale: 1.06 }}
                whileTap={{ scale: 0.92 }}
                onClick={data.refresh}
                aria-label="Sync live Maldives weather"
                title="Sincronizar clima y mareas en vivo"
                className="inline-flex items-center justify-center w-7 h-7 rounded-full border border-[rgba(245,242,234,0.3)] bg-[rgba(24,61,53,0.45)] text-[#F5F2EA] cursor-pointer hover:bg-[#F5F2EA] hover:text-[#183D35] transition-colors"
              >
                <RefreshCw
                  className={`w-3 h-3 ${data.isSyncing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
              </motion.button>

              <motion.button
                type="button"
                whileHover={reducedMotion ? undefined : { y: -1 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setExpanded((prev) => !prev)}
                aria-expanded={expanded}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[rgba(245,242,234,0.3)] bg-[rgba(24,61,53,0.45)] text-[10px] font-semibold tracking-[0.16em] uppercase text-[#F5F2EA] cursor-pointer hover:bg-[#F5F2EA] hover:text-[#183D35] transition-colors"
              >
                <span>6h Forecast</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform duration-300 ${
                    expanded ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </motion.button>
            </div>
          </div>
        </div>

        {/* Expandable 6-Hour Lagoon & Tide Forecast */}
        <AnimatePresence initial={false}>
          {expanded ? (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.42, ease: SOLERA_EASE }}
              className="overflow-hidden"
            >
              <div className="mt-3 pt-3 border-t border-[rgba(245,242,234,0.16)] grid grid-cols-1 min-[901px]:grid-cols-[auto_1fr_auto] gap-4 min-[901px]:gap-5 items-center">
                <div className="flex flex-wrap sm:flex-nowrap items-center justify-between sm:justify-start gap-4">
                  <div className="min-w-0">
                    <span className="block text-[9px] tracking-[0.22em] uppercase text-[#E6D8BA]/85 mb-1">
                      6h Tide Curve
                    </span>
                    <TideCurveSparkline
                      values={data.hourlyForecast.map((s) => s.tideM)}
                      reducedMotion={reducedMotion}
                    />
                  </div>
                  <div className="text-[10.5px] sm:text-[11px] tracking-[0.12em] uppercase opacity-85 space-y-0.5 tabular-nums">
                    <div>Swell {data.waveHeightM} m</div>
                    <div>Feels {data.feelsLikeC}°C · {data.humidityPct}%</div>
                  </div>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-2.5">
                  {data.hourlyForecast.map((slot, idx) => (
                    <motion.div
                      key={`${slot.hourLabel}-${idx}`}
                      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.35,
                        delay: idx * 0.055,
                        ease: SOLERA_EASE,
                      }}
                      whileHover={reducedMotion ? undefined : { y: -2 }}
                      className="flex flex-col items-start gap-1 border-l border-[rgba(245,242,234,0.18)] pl-2.5 sm:pl-3 py-1 tabular-nums rounded-r-md transition-colors hover:bg-[rgba(245,242,234,0.06)]"
                    >
                      <span className="text-[9.5px] sm:text-[10px] tracking-[0.16em] text-[#E6D8BA]">
                        {idx === 0 ? 'NOW' : slot.hourLabel}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <AnimatedWeatherGlyph
                          kind={slot.weatherKind}
                          isDay={data.isDay}
                          reducedMotion={reducedMotion}
                          size={14}
                        />
                        <span className="text-[11.5px] sm:text-[12px] font-medium">
                          {slot.tempC}°C
                        </span>
                      </div>
                      <span className="text-[9.5px] sm:text-[10px] opacity-72">
                        {slot.tideM >= 0 ? '+' : ''}
                        {slot.tideM.toFixed(2)} m
                      </span>
                    </motion.div>
                  ))}
                </div>

                <div className="text-[9.5px] sm:text-[10px] tracking-[0.16em] uppercase opacity-65 text-left min-[901px]:text-right">
                  {data.source === 'live'
                    ? `Live Marine API · ${data.lastUpdated}`
                    : `Atoll Telemetry · ${data.lastUpdated}`}
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </motion.aside>
  );
}
