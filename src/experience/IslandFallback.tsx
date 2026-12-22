import { ISLAND_ZONES } from '@/src/data/islandZones';

interface IslandFallbackProps {
  activeIndex: number;
  onSelect: (index: number) => void;
  reason?: string;
}

export function IslandFallback({
  activeIndex,
  onSelect,
  reason,
}: IslandFallbackProps) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl bg-[#cde7f2] border border-[#13343B]/20">
      <svg
        viewBox="0 0 800 540"
        role="img"
        aria-label="Mapa ilustrado de la isla con seis zonas seleccionables"
        className="block h-full w-full"
      >
        <defs>
          <radialGradient id="solera-lag" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#a7e2ea" />
            <stop offset=".55" stopColor="#5ab6ce" />
            <stop offset="1" stopColor="#267391" />
          </radialGradient>
          <radialGradient id="solera-sea" cx="50%" cy="50%" r="75%">
            <stop offset="0" stopColor="#3585a3" />
            <stop offset="1" stopColor="#1b5973" />
          </radialGradient>
          <linearGradient id="solera-sand" x1="0" x2="1">
            <stop offset="0" stopColor="#F4EDE0" />
            <stop offset="1" stopColor="#E2D5BE" />
          </linearGradient>
          <filter id="solera-bl">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        <rect width="800" height="540" fill="url(#solera-sea)" />
        <g fill="none" stroke="#FFFFFF" strokeOpacity=".14">
          <ellipse cx="400" cy="270" rx="380" ry="250" />
          <ellipse cx="400" cy="270" rx="330" ry="215" />
        </g>
        <ellipse cx="400" cy="272" rx="310" ry="196" fill="url(#solera-lag)" />
        <ellipse
          cx="400"
          cy="272"
          rx="310"
          ry="196"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity=".45"
          strokeDasharray="2 7"
        />
        <path
          d="M215 285c-20-60 25-115 105-135s150-30 215-5 95 75 60 130-110 80-200 85-165-5-180-75z"
          fill="#1a5469"
          opacity=".35"
          filter="url(#solera-bl)"
          transform="translate(6 12)"
        />
        <path
          d="M215 285c-20-60 25-115 105-135s150-30 215-5 95 75 60 130-110 80-200 85-165-5-180-75z"
          fill="url(#solera-sand)"
        />
        <path
          d="M245 280c-10-42 30-85 90-100s130-20 180 0 70 55 45 95-95 58-165 62-140-5-150-57z"
          fill="#3b7c65"
        />
        <path
          d="M285 270c0-30 40-55 85-58s100 5 120 28-20 50-80 58-125-2-125-28z"
          fill="#265f4b"
        />
        <g fill="#183D35" opacity=".45">
          <circle cx="300" cy="232" r="9" />
          <circle cx="330" cy="215" r="11" />
          <circle cx="470" cy="215" r="10" />
          <circle cx="510" cy="245" r="8" />
          <circle cx="360" cy="305" r="9" />
          <circle cx="445" cy="300" r="10" />
        </g>
        <g
          stroke="#E2D5BE"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          opacity=".95"
        >
          <path d="M118 168l-60-30M120 176l-62 4M126 160l-50-48" />
          <path d="M95 400 40 420M110 404 60 440" />
          <path d="M702 150l60-26M706 160l66 4M700 140l50-40" />
        </g>
        <g fill="#FFFFFF" opacity=".95">
          <rect x="72" y="156" width="46" height="9" rx="1" />
          <rect x="654" y="140" width="46" height="9" rx="1" />
          <rect x="98" y="388" width="40" height="9" rx="1" />
          <rect x="598" y="404" width="40" height="9" rx="1" />
        </g>
        <path
          d="M610 360c30 20 50 40 70 78"
          stroke="#E2D5BE"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
          opacity=".9"
        />

        {ISLAND_ZONES.map((zone, idx) => {
          const isSelected = idx === activeIndex;
          const alignLeft = zone.svgX > 520;
          return (
            <g
              key={zone.id}
              tabIndex={0}
              role="button"
              aria-label={zone.name}
              aria-pressed={isSelected}
              onClick={() => onSelect(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(idx);
                }
              }}
              className="cursor-pointer outline-none"
            >
              <circle className="hs-ring" cx={zone.svgX} cy={zone.svgY} r="9" />
              <circle
                cx={zone.svgX}
                cy={zone.svgY}
                r={isSelected ? 6 : 5}
                fill={isSelected ? '#9A835E' : '#FFFFFF'}
              />
              <text
                x={alignLeft ? zone.svgX - 16 : zone.svgX + 16}
                y={zone.svgY + 4}
                textAnchor={alignLeft ? 'end' : 'start'}
                fill="#FFFFFF"
                fontSize="10"
                fontWeight="600"
                letterSpacing="0.14em"
                style={{
                  fontFamily: 'var(--sans)',
                  opacity: isSelected ? 1 : 0.85,
                }}
              >
                {zone.name.toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>

      <span className="absolute left-3.5 bottom-2.5 text-[10px] font-medium tracking-[0.12em] uppercase text-white/85">
        {reason || 'MAPA INTERACTIVO 2D · FALLBACK WEBGL'}
      </span>
    </div>
  );
}
