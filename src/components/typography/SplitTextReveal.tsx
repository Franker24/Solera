import { useRef, type ElementType } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export interface SplitTextSegment {
  text: string;
  italic?: boolean;
}

interface SplitTextRevealProps {
  segments: SplitTextSegment[];
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string;
  style?: React.CSSProperties;
  stagger?: number;
  delay?: number;
  triggerOnScroll?: boolean;
}

/**
 * React Bits-inspired SplitText reveal powered by GSAP & ScrollTrigger.
 * Animates each word inside a clean vertical overflow mask while preserving
 * editorial italic emphasis.
 */
export function SplitTextReveal({
  segments,
  as = 'h2',
  className = '',
  style,
  stagger = 0.055,
  delay = 0,
  triggerOnScroll = true,
}: SplitTextRevealProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      const el = rootRef.current;
      if (!el || reducedMotion) return;

      const words = el.querySelectorAll('.split-word-inner');
      if (!words.length) return;

      gsap.from(words, {
        yPercent: 115,
        opacity: 0,
        duration: 0.9,
        delay,
        stagger,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: triggerOnScroll
          ? {
              trigger: el,
              start: 'top 88%',
              once: true,
            }
          : undefined,
      });
    },
    { scope: rootRef, dependencies: [reducedMotion, triggerOnScroll] },
  );

  const Tag = as as ElementType;

  return (
    <Tag ref={rootRef} className={className} style={style}>
      {segments.map((segment, segIdx) => {
        const tokens = segment.text.split(/(\s+)/);
        return tokens.map((token, tokIdx) => {
          if (/^\s+$/.test(token)) {
            return <span key={`${segIdx}-${tokIdx}`}>{token}</span>;
          }
          if (!token) return null;

          return (
            <span
              key={`${segIdx}-${tokIdx}`}
              className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]"
            >
              <span className="split-word-inner inline-block will-change-transform">
                {segment.italic ? <em>{token}</em> : token}
              </span>
            </span>
          );
        });
      })}
    </Tag>
  );
}
