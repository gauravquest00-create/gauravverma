'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function GsapRevealProvider() {
  const pathname = usePathname();

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // Smooth zero-delay vertical reveals
      const revealEls = gsap.utils.toArray<HTMLElement>('[data-gsap="reveal"]');
      revealEls.forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0.01, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.42,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 95%',
              once: true
            }
          }
        );
      });

      // Horizontal detail slide reveals on scroll
      const horizontalEls = gsap.utils.toArray<HTMLElement>('[data-gsap="reveal-x"], .detail-section');
      horizontalEls.forEach((el, idx) => {
        gsap.fromTo(
          el,
          { opacity: 0.01, x: idx % 2 === 0 ? -24 : 24 },
          {
            opacity: 1,
            x: 0,
            duration: 0.45,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 94%',
              once: true
            }
          }
        );
      });

      // Crisp horizontal stagger for cards & metrics
      const staggerGroups = gsap.utils.toArray<HTMLElement>('[data-gsap="stagger"]');
      staggerGroups.forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>('[data-gsap-item]');
        if (!items.length) return;
        gsap.fromTo(
          items,
          { opacity: 0.01, x: 18 },
          {
            opacity: 1,
            x: 0,
            duration: 0.36,
            stagger: 0.04,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: group,
              start: 'top 95%',
              once: true
            }
          }
        );
      });
    });

    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
    };
  }, [pathname]);

  return null;
}
