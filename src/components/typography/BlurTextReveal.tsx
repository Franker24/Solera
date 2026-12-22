import { motion } from 'motion/react';
import { SOLERA_EASE } from '@/src/animations/motionConfig';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';

interface BlurTextRevealProps {
  text: string;
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  wordDelay?: number;
  as?: 'p' | 'span' | 'div';
}

/**
 * React Bits-inspired BlurText reveal powered by Motion.
 * Transitions words smoothly from soft atmospheric blur to crisp focus.
 */
export function BlurTextReveal({
  text,
  className = '',
  style,
  delay = 0,
  wordDelay = 0.028,
  as = 'p',
}: BlurTextRevealProps) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    const Tag = as;
    return (
      <Tag className={className} style={style}>
        {text}
      </Tag>
    );
  }

  const words = text.split(/\s+/);
  const MotionTag = motion[as];

  return (
    <MotionTag
      className={className}
      style={style}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.35 }}
    >
      {words.map((word, idx) => (
        <motion.span
          key={`${idx}-${word}`}
          className="inline-block mr-[0.28em]"
          variants={{
            hidden: {
              opacity: 0,
              y: 8,
              filter: 'blur(6px)',
            },
            visible: {
              opacity: 1,
              y: 0,
              filter: 'blur(0px)',
              transition: {
                duration: 0.65,
                delay: delay + idx * wordDelay,
                ease: SOLERA_EASE,
              },
            },
          }}
        >
          {word}
        </motion.span>
      ))}
    </MotionTag>
  );
}
