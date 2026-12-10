/**
 * Gentle editorial scroll reveals using GSAP + ScrollTrigger.
 * Disabled automatically when prefers-reduced-motion is enabled.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './smoothScroll.js';

gsap.registerPlugin(ScrollTrigger);

export function initScrollAnimations(rootEl) {
  if (!rootEl || prefersReducedMotion()) return () => {};

  const ctx = gsap.context(() => {
    gsap.utils.toArray('[data-reveal]').forEach((el) => {
      gsap.from(el, {
        y: 22,
        opacity: 0,
        duration: 0.7,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      });
    });
  }, rootEl);

  return () => ctx.revert();
}
