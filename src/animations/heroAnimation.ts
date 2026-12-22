import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function runHeroAnimations(
  container: HTMLElement,
  reducedMotion: boolean,
  onCurtainDone?: () => void,
): () => void {
  if (reducedMotion) {
    return () => {};
  }

  const ctx = gsap.context(() => {
    const tl = gsap.timeline({
      onComplete: () => {
        onCurtainDone?.();
      },
    });

    tl.from('.curtain-letter', {
      yPercent: 110,
      duration: 1.05,
      ease: 'power3.out',
      stagger: 0.065,
    })
      .from(
        '.curtain-tide',
        {
          scaleX: 0,
          duration: 0.75,
          ease: 'power2.out',
        },
        '-=0.4',
      )
      .from(
        '.curtain-tagline',
        {
          opacity: 0,
          y: 12,
          duration: 0.85,
          ease: 'power2.out',
        },
        '-=0.45',
      )
      .to(
        '.hero-curtain',
        {
          yPercent: -100,
          duration: 1.2,
          ease: 'power3.inOut',
        },
        '+=0.4',
      )
      .from(
        '.hero-bg',
        {
          scale: 1.14,
          duration: 2.1,
          ease: 'power2.out',
        },
        '<',
      )
      .from(
        '.hero-content-item',
        {
          opacity: 0,
          y: 30,
          duration: 0.95,
          ease: 'power2.out',
          stagger: 0.14,
        },
        '-=0.9',
      )
      .from(
        '.hero-title-letter',
        {
          yPercent: 112,
          opacity: 0,
          rotateZ: 3,
          duration: 0.9,
          ease: 'power4.out',
          stagger: 0.06,
          clearProps: 'transform,opacity',
        },
        '-=0.85',
      );

    gsap.to('.hero-bg', {
      yPercent: 8,
      ease: 'none',
      scrollTrigger: {
        trigger: container,
        scrub: true,
        start: 'top top',
        end: 'bottom top',
      },
    });
  }, container);

  return () => ctx.revert();
}
