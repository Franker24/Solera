import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;
let tickerCallback: ((time: number) => void) | null = null;

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export function initSmoothScroll(reducedMotion: boolean): Lenis | null {
  if (typeof window === 'undefined' || reducedMotion) {
    return null;
  }

  if (lenisInstance) {
    return lenisInstance;
  }

  const lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.3,
  });

  lenis.on('scroll', ScrollTrigger.update);

  tickerCallback = (time: number) => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.add(tickerCallback);
  gsap.ticker.lagSmoothing(0);

  lenisInstance = lenis;
  return lenis;
}

export function destroySmoothScroll(): void {
  if (tickerCallback) {
    gsap.ticker.remove(tickerCallback);
    tickerCallback = null;
  }
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
}

export function scrollToHash(href: string, offset = 0): void {
  const targetEl = document.querySelector(href) as HTMLElement | null;
  if (!targetEl) return;

  if (lenisInstance) {
    lenisInstance.scrollTo(targetEl, { offset });
  } else {
    targetEl.scrollIntoView({ behavior: 'auto' });
  }
}

export function scrollToPosition(top: number): void {
  if (lenisInstance) {
    lenisInstance.scrollTo(top, { duration: 1.1 });
  } else {
    window.scrollTo({ top, behavior: 'smooth' });
  }
}

export function initGlobalScrollReveals(scope: HTMLElement): () => void {
  document.documentElement.classList.add('js');

  const ctx = gsap.context(() => {
    const parallaxEls = gsap.utils.toArray<HTMLElement>('.px', scope);
    parallaxEls.forEach((el) => {
      const speed = Number(el.dataset.s || 6);
      if (!el.parentElement) return;
      gsap.fromTo(
        el,
        { yPercent: -speed },
        {
          yPercent: speed,
          ease: 'none',
          scrollTrigger: {
            trigger: el.parentElement,
            scrub: true,
            start: 'top bottom',
            end: 'bottom top',
          },
        },
      );
    });

    const clipEls = gsap.utils.toArray<HTMLElement>('.pano, .sm', scope);
    clipEls.forEach((el) => {
      gsap.from(el, {
        clipPath: 'inset(0 100% 0 0)',
        duration: 1.35,
        ease: 'power3.inOut',
        scrollTrigger: {
          trigger: el,
          start: 'top 82%',
          once: true,
        },
      });
    });

    const revealEls = gsap.utils.toArray<HTMLElement>('.rv', scope);
    revealEls.forEach((el) => {
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 0.95,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      });
    });
  }, scope);

  return () => {
    ctx.revert();
    document.documentElement.classList.remove('js');
  };
}
