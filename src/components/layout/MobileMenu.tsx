import { useEffect, useRef, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SOLERA_EASE } from '@/src/animations/motionConfig';
import { scrollToHash } from '@/src/animations/scrollAnimations';

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

const MENU_LINKS = [
  { href: '#sanctuaries', label: 'Sanctuaries' },
  { href: '#beyond', label: 'Experiences' },
  { href: '#philosophy', label: 'Philosophy' },
  { href: '#island', label: 'The Island' },
  { href: '#escape', label: 'Enquire' },
] as const;

export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus(), 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  const handleLinkClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    onClose();
    window.setTimeout(() => scrollToHash(href), 220);
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          id="solera-mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          initial={{ y: '-100%' }}
          animate={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.65, ease: SOLERA_EASE }}
          className="fixed inset-0 z-[60] flex flex-col justify-center gap-2 bg-[#183D35] text-[#F5F2EA]"
          style={{ padding: '100px var(--g) 40px' }}
        >
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="absolute top-7 right-[var(--g)] min-h-[44px] min-w-[44px] flex items-center justify-end bg-transparent border-0 text-[#F5F2EA] text-[11px] font-semibold tracking-[0.2em] uppercase cursor-pointer"
          >
            CLOSE
          </button>

          {MENU_LINKS.map((link, index) => (
            <motion.a
              key={link.href}
              href={link.href}
              onClick={(e) => handleLinkClick(e, link.href)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: 0.12 + index * 0.065,
                ease: SOLERA_EASE,
              }}
              className="leading-[1.15] hover:text-[#D8CDBA] transition-colors"
              style={{
                fontFamily: 'var(--serif)',
                fontSize: 'clamp(40px, 11vw, 64px)',
              }}
            >
              {link.label}
            </motion.a>
          ))}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
