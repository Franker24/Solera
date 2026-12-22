import type { MouseEvent } from 'react';
import { motion } from 'motion/react';
import {
  FiArrowUp,
  FiArrowUpRight,
  FiBookOpen,
  FiCompass,
  FiHome,
  FiMail,
  FiMapPin,
  FiPhone,
  FiSun,
} from 'react-icons/fi';
import { FaInstagram, FaPinterestP } from 'react-icons/fa6';
import { scrollToHash } from '@/src/animations/scrollAnimations';
import { SOLERA_EASE } from '@/src/animations/motionConfig';

const EXPLORE_LINKS = [
  { href: '#sanctuaries', label: 'Sanctuaries', icon: FiHome },
  { href: '#beyond', label: 'Experiences', icon: FiCompass },
  { href: '#philosophy', label: 'Philosophy', icon: FiBookOpen },
  { href: '#island', label: 'The Island', icon: FiSun },
] as const;

export function Footer() {
  const handleLinkClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith('#')) return;
    e.preventDefault();
    scrollToHash(href);
  };

  return (
    <footer
      className="relative overflow-hidden bg-[#153630] text-[#F5F2EA] border-t border-[rgba(245,242,234,0.12)] pt-16 pb-8 min-[901px]:pt-24 min-[901px]:pb-10"
      style={{ paddingLeft: 'var(--g)', paddingRight: 'var(--g)' }}
    >
      {/* Animated subtle bronze horizon accent */}
      <motion.span
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.9, ease: SOLERA_EASE }}
        className="pointer-events-none absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#9A835E]/70 to-transparent origin-center"
      />

      <div className="wrap grid grid-cols-2 min-[901px]:grid-cols-[2fr_1fr_1fr_1fr] gap-x-6 gap-y-9 min-[901px]:gap-10">
        <motion.div
          className="col-span-2 min-[901px]:col-span-1"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: SOLERA_EASE }}
        >
          <div
            className="font-medium tracking-[0.28em]"
            style={{
              fontFamily: 'var(--serif)',
              fontSize: 'clamp(32px, 4vw, 52px)',
            }}
          >
            SOLÉRA
          </div>
          <p
            className="mt-4 italic text-[#F5F2EA]/92"
            style={{ fontFamily: 'var(--serif)', fontSize: '22px' }}
          >
            A world apart. A place of your own.
          </p>
          <p className="mt-3 text-[13px] opacity-60">
            Private Island Resort · Maldives (marca ficticia)
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, delay: 0.08, ease: SOLERA_EASE }}
        >
          <h4 className="font-sans text-[10px] font-semibold tracking-[0.24em] uppercase text-[#C4AC83] mb-[18px]">
            Explore
          </h4>
          <ul className="space-y-3 text-[15px] opacity-85">
            {EXPLORE_LINKS.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <a
                  href={href}
                  onClick={(e) => handleLinkClick(e, href)}
                  className="group inline-flex items-center gap-2.5 hover:text-[#D8CDBA] transition-colors"
                >
                  <Icon
                    className="w-3.5 h-3.5 text-[#9A835E] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                  <FiArrowUpRight
                    className="w-3 h-3 opacity-0 -translate-x-1 transition-all duration-300 group-hover:opacity-80 group-hover:translate-x-0"
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, delay: 0.16, ease: SOLERA_EASE }}
        >
          <h4 className="font-sans text-[10px] font-semibold tracking-[0.24em] uppercase text-[#C4AC83] mb-[18px]">
            Contact
          </h4>
          <ul className="space-y-3 text-[15px] opacity-85">
            <li>
              <a
                href="mailto:stay@solera.example"
                className="group inline-flex items-center gap-2.5 hover:text-[#D8CDBA] transition-colors"
              >
                <FiMail
                  className="w-3.5 h-3.5 text-[#9A835E] transition-transform duration-300 group-hover:scale-110"
                  aria-hidden="true"
                />
                <span>stay@solera.example</span>
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <FiPhone className="w-3.5 h-3.5 text-[#9A835E]" aria-hidden="true" />
              <span className="tabular-nums">+960 000 0000</span>
            </li>
            <li className="flex items-center gap-2.5">
              <FiMapPin className="w-3.5 h-3.5 text-[#9A835E]" aria-hidden="true" />
              <span>Malé, Maldives</span>
            </li>
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, delay: 0.24, ease: SOLERA_EASE }}
        >
          <h4 className="font-sans text-[10px] font-semibold tracking-[0.24em] uppercase text-[#C4AC83] mb-[18px]">
            Follow
          </h4>
          <ul className="space-y-3 text-[15px] opacity-85">
            <li>
              <a
                href="#arrival"
                onClick={(e) => handleLinkClick(e, '#arrival')}
                className="group inline-flex items-center gap-2.5 hover:text-[#D8CDBA] transition-colors"
              >
                <FaInstagram
                  className="w-3.5 h-3.5 text-[#9A835E] transition-transform duration-300 group-hover:scale-110"
                  aria-hidden="true"
                />
                <span>Instagram</span>
              </a>
            </li>
            <li>
              <a
                href="#sanctuaries"
                onClick={(e) => handleLinkClick(e, '#sanctuaries')}
                className="group inline-flex items-center gap-2.5 hover:text-[#D8CDBA] transition-colors"
              >
                <FaPinterestP
                  className="w-3.5 h-3.5 text-[#9A835E] transition-transform duration-300 group-hover:scale-110"
                  aria-hidden="true"
                />
                <span>Pinterest</span>
              </a>
            </li>
            <li>
              <a
                href="#philosophy"
                onClick={(e) => handleLinkClick(e, '#philosophy')}
                className="group inline-flex items-center gap-2.5 hover:text-[#D8CDBA] transition-colors"
              >
                <FiBookOpen
                  className="w-3.5 h-3.5 text-[#9A835E] transition-transform duration-300 group-hover:scale-110"
                  aria-hidden="true"
                />
                <span>Journal</span>
              </a>
            </li>
          </ul>
        </motion.div>
      </div>

      <div className="wrap flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center justify-between gap-4 mt-12 min-[901px]:mt-[68px] pt-6 border-t border-[rgba(245,242,234,0.12)] text-[12px] text-[#F5F2EA]/60">
        <span>© 2026 SOLÉRA. Proyecto de diseño, no es un resort real.</span>

        <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-6">
          <span>Privacy · Terms · Accessibility</span>
          <motion.button
            type="button"
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => scrollToHash('#arrival')}
            aria-label="Volver arriba"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F5F2EA]/25 text-[#F5F2EA] cursor-pointer transition-colors duration-300 hover:bg-[#F5F2EA] hover:text-[#153630]"
          >
            <FiArrowUp className="w-4 h-4" aria-hidden="true" />
          </motion.button>
        </div>
      </div>
    </footer>
  );
}
