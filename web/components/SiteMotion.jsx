'use client';

import { useEffect } from 'react';

/**
 * Motion port of the proposal's dist/app.js, unchanged in character:
 * intro counter, hero entrance, pinned statement, clip reveals, vision scrub,
 * pinned closing card, footer parallax. All of it behind prefers-reduced-motion.
 */
export default function SiteMotion() {
  useEffect(() => {
    let cancelled = false;
    let teardown = () => {};
    const listeners = [];
    const on = (target, type, fn, opts) => {
      target.addEventListener(type, fn, opts);
      listeners.push(() => target.removeEventListener(type, fn, opts));
    };

    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

    (async () => {
      const { gsap } = await import('gsap');
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

      // benefit counter
      const benefitObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              $('#benefit-current').textContent = String(
                $$('.benefit').indexOf(entry.target) + 1
              ).padStart(2, '0');
            }
          });
        },
        { rootMargin: '-20% 0px -40% 0px', threshold: 0 }
      );
      $$('.benefit').forEach((el) => benefitObserver.observe(el));

      const ctx = gsap.context(() => {
        const heroImage = $('.hero-image');
        const ready = Promise.allSettled([heroImage?.decode?.() ?? Promise.resolve(), document.fonts.ready]);

        const start = async () => {
          await Promise.race([ready, new Promise((r) => setTimeout(r, 4500))]);
          if (cancelled) return;

          if (!motion.matches) {
            const count = { value: 0 };
            gsap
              .timeline({ defaults: { ease: 'power3.inOut' } })
              .to('.intro-track i', { width: '100%', duration: 0.65 }, 0)
              .to(
                count,
                {
                  value: 100,
                  duration: 0.65,
                  onUpdate: () => {
                    $('#load-count').textContent = `${Math.round(count.value)}%`;
                  }
                },
                0
              )
              .to('.intro-center', { opacity: 0, duration: 0.25 }, 0.7)
              .to('.intro-top', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, 0.85)
              .to('.intro-bottom', { yPercent: 100, duration: 1.1, ease: 'expo.inOut' }, 0.85)
              .from('.hero-image', { scale: 1.15, duration: 1.8, ease: 'power3.out' }, 1)
              .from('.hero-head h1 span', { yPercent: 100, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power4.out' }, 1.3)
              .from('.hero-cta,.hero-bottom,.hero-foot', { y: 25, opacity: 0, duration: 0.7, stagger: 0.12 }, 1.6)
              .set('.intro', { display: 'none' })
              .add(() => ScrollTrigger.refresh());
          } else {
            $('.intro')?.remove();
          }

          gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
            gsap.to('.hero-media', {
              yPercent: -20,
              ease: 'none',
              scrollTrigger: { trigger: '.statement', start: 'top bottom', end: 'top top', scrub: true }
            });

            const statement = gsap.timeline({
              scrollTrigger: { trigger: '.statement', start: 'top top', end: '+=100%', pin: true, scrub: 0.6 }
            });
            statement
              .to('.statement-copy.first', { y: -35, opacity: 0, duration: 0.35 }, 0.15)
              .fromTo('.statement-copy.second', { y: 35, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45 }, 0.4)
              .to('.statement-image', { yPercent: -12, duration: 1, ease: 'none' }, 0);

            $$('.benefit .photo').forEach((photo) => {
              gsap.from(photo, {
                clipPath: 'inset(0 0 100% 0)',
                duration: 1,
                ease: 'power3.out',
                scrollTrigger: { trigger: photo, start: 'top 92%', once: true }
              });
            });

            gsap.to('.vision-scene>img', {
              scale: 1.16,
              ease: 'none',
              scrollTrigger: { trigger: '.vision-scene', start: 'top bottom', end: 'bottom top', scrub: 0.6 }
            });
            $$('.vision-notes article').forEach((article) =>
              gsap.from(article, {
                y: 50,
                opacity: 0,
                duration: 0.9,
                ease: 'power3.out',
                scrollTrigger: { trigger: article, start: 'top 85%', once: true }
              })
            );

            gsap.set('.closing-card', { xPercent: -50, yPercent: 110, x: 0, y: 0 });
            const closing = gsap.timeline({
              scrollTrigger: {
                trigger: '.closing',
                start: 'top top',
                end: '+=200%',
                pin: true,
                scrub: 1,
                invalidateOnRefresh: true
              }
            });
            closing
              .to('.closing-bg', { scale: 1.13, duration: 1.8, ease: 'none' }, 0)
              .to('.closing-left', { x: () => -window.innerWidth * 0.45, scale: 0.55, duration: 1.2, ease: 'none' }, 0)
              .to('.closing-right', { x: () => window.innerWidth * 0.45, scale: 0.55, duration: 1.2, ease: 'none' }, 0)
              .to('.closing-card', { yPercent: -50, duration: 1.2, ease: 'power1.out' }, 0.45)
              .to({}, { duration: 0.5 });

            gsap.fromTo(
              '.footer-image>img',
              { yPercent: -15, scale: 1.15 },
              {
                yPercent: 0,
                scale: 1,
                ease: 'none',
                scrollTrigger: { trigger: '.footer-image', start: 'top bottom', end: 'bottom bottom', scrub: 1 }
              }
            );

            return () => {};
          });

          ScrollTrigger.refresh();
        };

        start().catch((error) => {
          console.error('Motion setup:', error);
          $('.intro')?.remove();
        });
      });

      const onLoad = () => ScrollTrigger.refresh();
      on(window, 'load', onLoad);
      on(motion, 'change', () => ScrollTrigger.refresh());

      teardown = () => {
        benefitObserver.disconnect();
        ctx.revert();
        ScrollTrigger.getAll().forEach((t) => t.kill());
      };
    })();

    return () => {
      cancelled = true;
      listeners.forEach((off) => off());
      teardown();
    };
  }, []);

  return null;
}
