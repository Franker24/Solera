const BRAND_LETTERS = ['S', 'O', 'L', 'É', 'R', 'A'];

interface HeroCurtainProps {
  hidden?: boolean;
}

export function HeroCurtain({ hidden = false }: HeroCurtainProps) {
  if (hidden) return null;

  return (
    <div
      className="hero-curtain absolute inset-0 z-[5] flex flex-col items-center justify-center bg-[#F5F2EA] px-6 text-center text-[#183D35]"
      aria-hidden="true"
    >
      <div
        className="overflow-hidden font-[var(--serif)] font-normal leading-[0.95] tracking-[0.14em]"
        style={{
          fontFamily: 'var(--serif)',
          fontSize: 'clamp(56px, 11vw, 168px)',
          padding: '0 0 0.08em 0.14em',
        }}
      >
        {BRAND_LETTERS.map((char, idx) => (
          <span key={idx} className="curtain-letter inline-block">
            {char}
          </span>
        ))}
      </div>
      <span className="curtain-tide tide mx-auto mt-7 mb-0" />
      <div
        className="curtain-tagline mt-6 italic"
        style={{
          fontFamily: 'var(--serif)',
          fontSize: 'clamp(18px, 2vw, 26px)',
        }}
      >
        A world apart. A place of your own.
      </div>
    </div>
  );
}
