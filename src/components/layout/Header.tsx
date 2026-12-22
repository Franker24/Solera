import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { motion } from 'motion/react';
import { scrollToHash } from '@/src/animations/scrollAnimations';
import { SOLERA_EASE } from '@/src/animations/motionConfig';

import { Volume2, VolumeX } from 'lucide-react';

interface HeaderProps {
  menuOpen: boolean;
  onOpenMenu: () => void;
  burgerRef: React.RefObject<HTMLButtonElement | null>;
  isMuted: boolean;
  onToggleMute: () => void;
}

const NAV_ITEMS = [
  { href: '#sanctuaries', id: 'sanctuaries', label: 'Sanctuaries' },
  { href: '#beyond', id: 'beyond', label: 'Experiences' },
  { href: '#philosophy', id: 'philosophy', label: 'Philosophy' },
  { href: '#island', id: 'island', label: 'The Island' },
] as const;

export function Header({
  menuOpen,
  onOpenMenu,
  burgerRef,
  isMuted,
  onToggleMute,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const lastYRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const lastY = lastYRef.current;

      setScrolled(y > 64);
      if (y < 240) {
        setActiveId(null);
      }

      if (y > lastY + 8 && y > 560 && !menuOpen) {
        setHidden(true);
      } else if (y < lastY - 4 || y <= 560) {
        setHidden(false);
      }
      lastYRef.current = y;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [menuOpen]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-28% 0px -48% 0px', threshold: [0.1, 0.35, 0.6] },
    );

    NAV_ITEMS.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleNavClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    scrollToHash(href);
  };

  return (
    <header
      className={`solera-header ${scrolled ? 'sc' : ''} ${hidden ? 'hide' : ''}`}
    >
      <div className="solera-header-inner">
        <a
          href="#arrival"
          aria-label="SOLÉRA"
          onClick={(e) => handleNavClick(e, '#arrival')}
          className="justify-self-start whitespace-nowrap shrink-0 text-[22px] min-[901px]:text-[24px] font-medium tracking-[0.28em]"
          style={{ fontFamily: 'var(--serif)' }}
        >
          SOLÉRA
        </a>

        <nav
          className="hidden min-[901px]:flex items-center gap-8"
          aria-label="Main"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                aria-current={isActive ? 'true' : undefined}
                className={`solera-nav-link shrink-0 transition-opacity duration-300 ${
                  isActive ? 'opacity-100' : 'opacity-78 hover:opacity-100'
                }`}
              >
                {item.label}
                {isActive && scrolled ? (
                  <motion.span
                    layoutId="header-active-indicator"
                    transition={{ duration: 0.4, ease: SOLERA_EASE }}
                    className="absolute inset-x-0 -bottom-[2px] h-[1.5px] bg-[#9A835E]"
                  />
                ) : null}
              </a>
            );
          })}
        </nav>

        <div className="justify-self-end flex items-center gap-2.5 sm:gap-3 shrink-0">
          <motion.button
            type="button"
            data-audio-toggle="true"
            whileTap={{ scale: 0.92 }}
            onClick={onToggleMute}
            aria-label={isMuted ? 'Activar música ambiente' : 'Silenciar música ambiente'}
            aria-pressed={!isMuted}
            title={isMuted ? 'Activar música ambiente' : 'Silenciar música ambiente'}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer transition-colors duration-300 ${
              scrolled
                ? 'border-[#183D35]/24 bg-transparent text-[#183D35] hover:bg-[#183D35] hover:text-[#F5F2EA]'
                : 'border-[#F5F2EA]/55 bg-[rgba(24,61,53,0.28)] text-[#F5F2EA] hover:bg-[#F5F2EA] hover:text-[#183D35]'
            }`}
          >
            {isMuted ? (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </motion.button>

          <a
            href="#escape"
            onClick={(e) => handleNavClick(e, '#escape')}
            className={`hidden min-[901px]:inline-flex h-9 items-center px-5 rounded-full border text-[11px] font-semibold tracking-[0.2em] uppercase whitespace-nowrap transition-colors duration-300 ${
              scrolled
                ? 'border-[#183D35]/28 bg-[#183D35] text-[#F5F2EA] hover:bg-[#9A835E] hover:border-[#9A835E]'
                : 'border-[#F5F2EA]/75 bg-transparent text-[#F5F2EA] hover:bg-[#F5F2EA] hover:text-[#183D35]'
            }`}
          >
            Enquire
          </a>

          <button
            ref={burgerRef}
            type="button"
            onClick={onOpenMenu}
            aria-expanded={menuOpen}
            aria-controls="solera-mobile-menu"
            className="min-[901px]:hidden min-h-[44px] min-w-[44px] flex items-center justify-end bg-transparent border-0 text-[11px] font-semibold tracking-[0.2em] uppercase cursor-pointer whitespace-nowrap"
          >
            MENU
          </button>
        </div>
      </div>
    </header>
  );
}
