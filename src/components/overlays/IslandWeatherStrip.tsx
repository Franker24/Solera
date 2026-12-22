import { ArrowDown, ArrowUp, Droplets, RefreshCw, Sun, Waves, Wind } from 'lucide-react';
import { motion } from 'motion/react';
import { useMaldivesMarineWeather } from '@/src/hooks/useMaldivesMarineWeather';
import { SOLERA_EASE } from '@/src/animations/motionConfig';

function formatTideHeight(heightM: number): string {
  return `${heightM >= 0 ? '+' : ''}${heightM.toFixed(2)} m`;
}

export function IslandWeatherStrip() {
  const data = useMaldivesMarineWeather();

  return (
    <motion.div
      aria-label="Clima y mareas en vivo de Maldivas"
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.65, ease: SOLERA_EASE }}
      className="mb-10 sm:mb-12 rounded-[18px] border border-[#183D35]/14 bg-[#F5F2EA]/72 px-5 py-4 sm:px-7 sm:py-5 text-[#183D35]"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Location & Local Time */}
        <div className="flex items-center justify-between gap-4 border-b border-[#183D35]/10 pb-3 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-7">
          <div>
            <span className="block text-[10px] font-semibold tracking-[0.24em] uppercase text-[#7E6642]">
              {data.locationLabel} · Live Conditions
            </span>
            <div className="mt-1 flex items-center gap-2.5 text-[14px] font-medium tabular-nums text-[#183D35]">
              <span>{data.localTime} MVT</span>
              <span aria-hidden="true" className="opacity-35">
                ·
              </span>
              <span className="text-[#183D35]/70">{data.conditionLabel}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={data.refresh}
            aria-label="Actualizar clima y mareas"
            title="Actualizar datos en vivo"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#183D35]/20 bg-transparent text-[#183D35] cursor-pointer transition-colors hover:bg-[#183D35] hover:text-[#F5F2EA] lg:hidden"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${data.isSyncing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Live Telemetry Grid: Temperature, Humidity, Sea/Wind & Tide Times */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-5 gap-y-4 lg:flex lg:flex-1 lg:items-center lg:justify-between lg:gap-6 lg:px-2">
          {/* Air Temperature */}
          <div className="flex items-center gap-3">
            <Sun className="h-4 w-4 shrink-0 text-[#9A835E]" aria-hidden="true" />
            <div>
              <span className="block text-[9.5px] font-semibold tracking-[0.2em] uppercase text-[#183D35]/58">
                Temperature
              </span>
              <span className="text-[16px] sm:text-[17px] font-medium tabular-nums">
                {data.temperatureC}°C
                <span className="ml-1.5 text-[12px] font-light text-[#183D35]/60">
                  feels {data.feelsLikeC}°
                </span>
              </span>
            </div>
          </div>

          {/* Humidity */}
          <div className="flex items-center gap-3">
            <Droplets className="h-4 w-4 shrink-0 text-[#52857b]" aria-hidden="true" />
            <div>
              <span className="block text-[9.5px] font-semibold tracking-[0.2em] uppercase text-[#183D35]/58">
                Humidity
              </span>
              <span className="text-[16px] sm:text-[17px] font-medium tabular-nums">
                {data.humidityPct}%
                <span className="ml-1.5 text-[12px] font-light text-[#183D35]/60">
                  Sea {data.seaTempC}°C
                </span>
              </span>
            </div>
          </div>

          {/* Next High Tide */}
          <div className="flex items-center gap-3">
            <ArrowUp className="h-4 w-4 shrink-0 text-[#3c7b74]" aria-hidden="true" />
            <div>
              <span className="block text-[9.5px] font-semibold tracking-[0.2em] uppercase text-[#183D35]/58">
                High Tide
              </span>
              <span className="text-[16px] sm:text-[17px] font-medium tabular-nums">
                {data.nextHighTide.time}
                <span className="ml-1.5 text-[12px] font-light text-[#183D35]/60">
                  {formatTideHeight(data.nextHighTide.heightM)}
                </span>
              </span>
            </div>
          </div>

          {/* Next Low Tide */}
          <div className="flex items-center gap-3">
            <ArrowDown className="h-4 w-4 shrink-0 text-[#9A835E]" aria-hidden="true" />
            <div>
              <span className="block text-[9.5px] font-semibold tracking-[0.2em] uppercase text-[#183D35]/58">
                Low Tide
              </span>
              <span className="text-[16px] sm:text-[17px] font-medium tabular-nums">
                {data.nextLowTide.time}
                <span className="ml-1.5 text-[12px] font-light text-[#183D35]/60">
                  {formatTideHeight(data.nextLowTide.heightM)}
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Desktop Wind/Wave Summary + Refresh Control */}
        <div className="hidden lg:flex items-center gap-4 border-l border-[#183D35]/10 pl-6">
          <div className="text-right text-[11px] font-medium tracking-[0.12em] uppercase text-[#183D35]/72 tabular-nums space-y-0.5">
            <div className="inline-flex items-center gap-1.5">
              <Wind className="h-3.5 w-3.5 text-[#7E6642]" aria-hidden="true" />
              <span>
                {data.windDirection} {data.windKmh} km/h
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5">
              <Waves className="h-3.5 w-3.5 text-[#3c7b74]" aria-hidden="true" />
              <span>
                {data.tideTrend} · {formatTideHeight(data.tideHeightM)}
              </span>
            </div>
          </div>

          <motion.button
            type="button"
            whileHover={{ rotate: 45 }}
            whileTap={{ scale: 0.92 }}
            onClick={data.refresh}
            aria-label="Actualizar clima y mareas"
            title="Sincronizar datos en vivo"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#183D35]/20 bg-transparent text-[#183D35] cursor-pointer transition-colors hover:bg-[#183D35] hover:text-[#F5F2EA]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${data.isSyncing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
