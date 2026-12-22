import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import {
  SplitTextReveal,
  type SplitTextSegment,
} from '@/src/components/typography/SplitTextReveal';
import { SOLERA_EASE } from '@/src/animations/motionConfig';

interface SectionHeaderProps {
  eyebrow: string;
  title?: ReactNode;
  segments?: SplitTextSegment[];
  withTide?: boolean;
  reveal?: boolean;
  eyebrowColor?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  segments,
  withTide = false,
  reveal = true,
  eyebrowColor,
}: SectionHeaderProps) {
  return (
    <div className={reveal ? 'rv' : undefined}>
      <motion.span
        initial={{ opacity: 0, x: -10 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.65, ease: SOLERA_EASE }}
        className="eyebrow"
        style={eyebrowColor ? { color: eyebrowColor } : undefined}
      >
        {eyebrow}
      </motion.span>

      {segments ? (
        <SplitTextReveal segments={segments} as="h2" />
      ) : (
        <h2>{title}</h2>
      )}

      {withTide ? (
        <motion.span
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.8, delay: 0.15, ease: SOLERA_EASE }}
          className="tide"
          aria-hidden="true"
        />
      ) : null}
    </div>
  );
}
