import { useCallback, useEffect, useState } from 'react';
import telemetryFallback from '@/src/data/maldivesTelemetry.json';

export type WeatherKind =
  | 'clear'
  | 'partly-cloudy'
  | 'overcast'
  | 'rain'
  | 'storm';

export interface HourlyMarineSlot {
  hourLabel: string;
  tempC: number;
  tideM: number;
  weatherKind: WeatherKind;
}

export interface TideEvent {
  time: string;
  heightM: number;
}

export interface MaldivesConditions {
  locationLabel: string;
  coordinates: string;
  temperatureC: number;
  feelsLikeC: number;
  humidityPct: number;
  windKmh: number;
  windDirection: string;
  conditionLabel: string;
  weatherKind: WeatherKind;
  isDay: boolean;
  seaTempC: number;
  waveHeightM: number;
  tideHeightM: number;
  tideTrend: 'Rising' | 'Falling' | 'Slack';
  nextHighTide: TideEvent;
  nextLowTide: TideEvent;
  localTime: string;
  hourlyForecast: HourlyMarineSlot[];
  source: 'live' | 'fallback';
  isSyncing: boolean;
  lastUpdated: string;
  refresh: () => void;
}

function mapWeatherCode(code: number): { label: string; kind: WeatherKind } {
  if (code === 0) return { label: 'Clear sky', kind: 'clear' };
  if (code === 1 || code === 2) {
    return { label: 'Mostly clear', kind: 'partly-cloudy' };
  }
  if (code === 3) return { label: 'Soft overcast', kind: 'overcast' };
  if (code === 45 || code === 48) return { label: 'Sea mist', kind: 'overcast' };
  if (code >= 51 && code <= 67) return { label: 'Warm shower', kind: 'rain' };
  if (code >= 80 && code <= 82) return { label: 'Passing rain', kind: 'rain' };
  if (code >= 95) return { label: 'Tropical storm', kind: 'storm' };
  return { label: 'Tropical breeze', kind: 'partly-cloudy' };
}

function degreesToCardinal(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

function getMaldivesClock(): {
  formatted: string;
  hour: number;
} {
  try {
    const now = new Date();
    const formatted = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Indian/Maldives',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(now);
    const hourStr = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Indian/Maldives',
      hour: '2-digit',
      hour12: false,
    }).format(now);
    return {
      formatted,
      hour: Number(hourStr) || 12,
    };
  } catch {
    return { formatted: '12:00:00', hour: 12 };
  }
}

function buildJsonFallbackConditions(): Omit<
  MaldivesConditions,
  'refresh' | 'isSyncing'
> {
  const clock = getMaldivesClock();
  const profile = telemetryFallback.diurnalProfile;

  const findNearestSlot = (targetHour: number) => {
    const wrapped = ((targetHour % 24) + 24) % 24;
    let best = profile[0];
    let bestDiff = 99;
    for (const entry of profile) {
      const diff = Math.min(
        Math.abs(entry.hour - wrapped),
        24 - Math.abs(entry.hour - wrapped),
      );
      if (diff < bestDiff) {
        bestDiff = diff;
        best = entry;
      }
    }
    return best;
  };

  const current = findNearestSlot(clock.hour);
  const next = findNearestSlot(clock.hour + 3);
  const tideDiff = next.tideM - current.tideM;
  const tideTrend: 'Rising' | 'Falling' | 'Slack' =
    tideDiff > 0.04 ? 'Rising' : tideDiff < -0.04 ? 'Falling' : 'Slack';

  const mapped = mapWeatherCode(current.code);
  const hourlyForecast: HourlyMarineSlot[] = Array.from(
    { length: 6 },
    (_, offset) => {
      const h = (clock.hour + offset) % 24;
      const slot = findNearestSlot(h);
      const slotMap = mapWeatherCode(slot.code);
      return {
        hourLabel: `${String(h).padStart(2, '0')}:00`,
        tempC: slot.tempC,
        tideM: Number(slot.tideM.toFixed(2)),
        weatherKind: slotMap.kind,
      };
    },
  );

  // Scan next 24 hours of fallback diurnal profile for upcoming peak high & low tides
  let fallbackHigh: TideEvent = { time: '06:00', heightM: 0.4 };
  let fallbackLow: TideEvent = { time: '12:00', heightM: -0.25 };
  let bestHighVal = -Infinity;
  let bestLowVal = Infinity;
  for (let offset = 1; offset <= 24; offset++) {
    const h = (clock.hour + offset) % 24;
    const slot = findNearestSlot(h);
    const label = `${String(h).padStart(2, '0')}:00`;
    if (slot.tideM > bestHighVal) {
      bestHighVal = slot.tideM;
      fallbackHigh = { time: label, heightM: Number(slot.tideM.toFixed(2)) };
    }
    if (slot.tideM < bestLowVal) {
      bestLowVal = slot.tideM;
      fallbackLow = { time: label, heightM: Number(slot.tideM.toFixed(2)) };
    }
  }

  return {
    locationLabel: telemetryFallback.location.name,
    coordinates: telemetryFallback.location.coordinates,
    temperatureC: current.tempC,
    feelsLikeC: current.tempC + 2,
    humidityPct: telemetryFallback.baseline.humidityPct,
    windKmh: telemetryFallback.baseline.windKmh,
    windDirection: 'SW',
    conditionLabel: mapped.label,
    weatherKind: mapped.kind,
    isDay: clock.hour >= 6 && clock.hour < 18,
    seaTempC: telemetryFallback.baseline.seaTempC,
    waveHeightM: telemetryFallback.baseline.waveHeightM,
    tideHeightM: Number(current.tideM.toFixed(2)),
    tideTrend,
    nextHighTide: fallbackHigh,
    nextLowTide: fallbackLow,
    localTime: clock.formatted,
    hourlyForecast,
    source: 'fallback',
    lastUpdated: clock.formatted.slice(0, 5),
  };
}

export function useMaldivesMarineWeather(): MaldivesConditions {
  const [conditions, setConditions] = useState<
    Omit<MaldivesConditions, 'refresh'>
  >(() => ({
    ...buildJsonFallbackConditions(),
    isSyncing: true,
  }));

  const syncNow = useCallback(async (signal?: AbortSignal) => {
    setConditions((prev) => ({ ...prev, isSyncing: true }));

    try {
      const weatherUrl =
        'https://api.open-meteo.com/v1/forecast?latitude=4.1755&longitude=73.5093&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,is_day&hourly=temperature_2m,weather_code&forecast_days=2&timezone=Indian%2FMaldives';
      const marineUrl =
        'https://marine-api.open-meteo.com/v1/marine?latitude=4.1755&longitude=73.5093&current=wave_height,sea_surface_temperature&hourly=sea_level_height_msl,wave_height&forecast_days=2&timezone=Indian%2FMaldives';

      const [weatherRes, marineRes] = await Promise.all([
        fetch(weatherUrl, { signal }),
        fetch(marineUrl, { signal }),
      ]);

      if (!weatherRes.ok) {
        throw new Error('Weather API error');
      }

      const weatherJson = await weatherRes.json();
      const marineJson = marineRes.ok ? await marineRes.json() : null;
      const currentW = weatherJson?.current;
      const currentM = marineJson?.current;

      const hourlyWTime: string[] = weatherJson?.hourly?.time ?? [];
      const hourlyWTemp: number[] = weatherJson?.hourly?.temperature_2m ?? [];
      const hourlyWCode: number[] = weatherJson?.hourly?.weather_code ?? [];
      const hourlyMSeaLevel: number[] =
        marineJson?.hourly?.sea_level_height_msl ?? [];

      const currentHourKey = String(currentW?.time || '').slice(0, 13);
      let startIdx = hourlyWTime.findIndex((t) => t.startsWith(currentHourKey));
      if (startIdx < 0) startIdx = 0;

      const fallbackBase = buildJsonFallbackConditions();
      const nowTide =
        typeof hourlyMSeaLevel[startIdx] === 'number'
          ? hourlyMSeaLevel[startIdx]
          : fallbackBase.tideHeightM;
      const nextTide =
        typeof hourlyMSeaLevel[startIdx + 1] === 'number'
          ? hourlyMSeaLevel[startIdx + 1]
          : nowTide;

      const diff = nextTide - nowTide;
      const tideTrend: 'Rising' | 'Falling' | 'Slack' =
        diff > 0.015 ? 'Rising' : diff < -0.015 ? 'Falling' : 'Slack';

      const hourlyForecast: HourlyMarineSlot[] = Array.from(
        { length: 6 },
        (_, offset) => {
          const i = startIdx + offset;
          const rawTime = hourlyWTime[i];
          const hourLabel = rawTime
            ? rawTime.slice(11, 16)
            : fallbackBase.hourlyForecast[offset]?.hourLabel ?? '12:00';
          const tempC =
            typeof hourlyWTemp[i] === 'number'
              ? Math.round(hourlyWTemp[i])
              : fallbackBase.temperatureC;
          const tideM =
            typeof hourlyMSeaLevel[i] === 'number'
              ? Number(hourlyMSeaLevel[i].toFixed(2))
              : fallbackBase.hourlyForecast[offset]?.tideM ?? 0;
          const code =
            typeof hourlyWCode[i] === 'number'
              ? hourlyWCode[i]
              : Number(currentW?.weather_code ?? 0);
          return {
            hourLabel,
            tempC,
            tideM,
            weatherKind: mapWeatherCode(code).kind,
          };
        },
      );

      // Determine upcoming high and low tide times from next 24h sea-level heights
      let nextHighTide: TideEvent = fallbackBase.nextHighTide;
      let nextLowTide: TideEvent = fallbackBase.nextLowTide;
      if (hourlyMSeaLevel.length > startIdx + 2) {
        const endIdx = Math.min(hourlyMSeaLevel.length - 1, startIdx + 24);
        let foundHigh: TideEvent | null = null;
        let foundLow: TideEvent | null = null;
        let maxVal = -Infinity;
        let minVal = Infinity;
        let maxTime = '';
        let minTime = '';

        for (let i = startIdx + 1; i < endIdx; i++) {
          const prev = hourlyMSeaLevel[i - 1];
          const cur = hourlyMSeaLevel[i];
          const next = hourlyMSeaLevel[i + 1];
          if (typeof cur !== 'number') continue;
          const tLabel = hourlyWTime[i]?.slice(11, 16) ?? '';

          if (cur > maxVal) {
            maxVal = cur;
            maxTime = tLabel;
          }
          if (cur < minVal) {
            minVal = cur;
            minTime = tLabel;
          }
          if (
            !foundHigh &&
            typeof prev === 'number' &&
            typeof next === 'number' &&
            cur >= prev &&
            cur > next
          ) {
            foundHigh = { time: tLabel, heightM: Number(cur.toFixed(2)) };
          }
          if (
            !foundLow &&
            typeof prev === 'number' &&
            typeof next === 'number' &&
            cur <= prev &&
            cur < next
          ) {
            foundLow = { time: tLabel, heightM: Number(cur.toFixed(2)) };
          }
        }

        if (foundHigh?.time) nextHighTide = foundHigh;
        else if (maxTime && Number.isFinite(maxVal)) {
          nextHighTide = { time: maxTime, heightM: Number(maxVal.toFixed(2)) };
        }
        if (foundLow?.time) nextLowTide = foundLow;
        else if (minTime && Number.isFinite(minVal)) {
          nextLowTide = { time: minTime, heightM: Number(minVal.toFixed(2)) };
        }
      }

      const mapped = mapWeatherCode(Number(currentW?.weather_code ?? 0));
      const clock = getMaldivesClock();

      setConditions({
        locationLabel: telemetryFallback.location.name,
        coordinates: telemetryFallback.location.coordinates,
        temperatureC: Math.round(
          currentW?.temperature_2m ?? fallbackBase.temperatureC,
        ),
        feelsLikeC: Math.round(
          currentW?.apparent_temperature ??
            currentW?.temperature_2m ??
            fallbackBase.feelsLikeC,
        ),
        humidityPct: Math.round(
          currentW?.relative_humidity_2m ?? fallbackBase.humidityPct,
        ),
        windKmh: Math.round(
          currentW?.wind_speed_10m ?? fallbackBase.windKmh,
        ),
        windDirection:
          typeof currentW?.wind_direction_10m === 'number'
            ? degreesToCardinal(currentW.wind_direction_10m)
            : fallbackBase.windDirection,
        conditionLabel: mapped.label,
        weatherKind: mapped.kind,
        isDay: Boolean(currentW?.is_day ?? 1),
        seaTempC:
          typeof currentM?.sea_surface_temperature === 'number'
            ? Math.round(currentM.sea_surface_temperature)
            : fallbackBase.seaTempC,
        waveHeightM:
          typeof currentM?.wave_height === 'number'
            ? Number(currentM.wave_height.toFixed(1))
            : fallbackBase.waveHeightM,
        tideHeightM: Number(nowTide.toFixed(2)),
        tideTrend,
        nextHighTide,
        nextLowTide,
        localTime: clock.formatted,
        hourlyForecast,
        source: 'live',
        isSyncing: false,
        lastUpdated: clock.formatted.slice(0, 5),
      });
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      const fallback = buildJsonFallbackConditions();
      setConditions({
        ...fallback,
        isSyncing: false,
      });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    syncNow(controller.signal);

    // Live Maldives second clock
    const clockInterval = window.setInterval(() => {
      const clock = getMaldivesClock();
      setConditions((prev) => ({
        ...prev,
        localTime: clock.formatted,
      }));
    }, 1000);

    // Auto-refresh live telemetry every 5 minutes
    const weatherInterval = window.setInterval(() => {
      syncNow();
    }, 300_000);

    return () => {
      controller.abort();
      window.clearInterval(clockInterval);
      window.clearInterval(weatherInterval);
    };
  }, [syncNow]);

  return {
    ...conditions,
    refresh: () => {
      void syncNow();
    },
  };
}
