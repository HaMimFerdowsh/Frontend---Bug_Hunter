/**
 * Lenis smooth scrolling paired with GSAP ScrollTrigger.
 * Falls back to native instant jumps when prefers-reduced-motion is enabled.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function initSmoothScroll() {
  if (typeof window === 'undefined' || prefersReducedMotion()) {
    return {
      scrollTo: (target) => {
        if (typeof target === 'number') window.scrollTo(0, target);
        else document.querySelector(target)?.scrollIntoView();
      },
      destroy: () => {},
    };
  }

  const lenis = new Lenis({
    duration: 1.05,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.1,
  });

  lenis.on('scroll', ScrollTrigger.update);

  const tick = (time) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return {
    scrollTo: (target) => lenis.scrollTo(target, { offset: -68 }),
    destroy: () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    },
  };
}
