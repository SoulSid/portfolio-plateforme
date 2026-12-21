'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const STAGGER_MS = 80;
const COUNT_MS = 900;

/** Fait défiler un nombre de 0 à sa valeur finale (zéros de tête conservés). */
function countUp(el: HTMLElement) {
  const target = Number(el.dataset.count);
  if (!Number.isFinite(target) || target <= 0) return;
  const width = el.textContent?.trim().length ?? 2;
  const start = performance.now();
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / COUNT_MS);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = String(Math.round(target * eased)).padStart(width, '0');
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/**
 * Apparition progressive des blocs marqués `data-reveal` quand ils entrent à l'écran.
 * - Les blocs qui entrent ensemble apparaissent en cascade (décalage de 80 ms).
 * - Un élément `data-count` à l'intérieur d'un bloc compte de 0 à sa valeur.
 * - Les cartes `data-spot` reçoivent un halo qui suit la souris.
 * - Sans JavaScript, ou si l'utilisateur a demandé moins d'animations, tout est
 *   affiché immédiatement : le masquage initial n'existe que sous `html.js`.
 */
export function RevealOnScroll() {
  const pathname = usePathname();

  /* Halo qui suit la souris sur les cartes marquées `data-spot` (souris uniquement). */
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const onMove = (event: PointerEvent) => {
      const card = (event.target as Element | null)?.closest<HTMLElement>('[data-spot]');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => document.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const show = (el: HTMLElement, delay: number) => {
      if (delay > 0) {
        el.style.transitionDelay = `${delay}ms`;
        el.addEventListener('transitionend', () => (el.style.transitionDelay = ''), { once: true });
      }
      el.classList.add('is-visible');
      if (!reduce) el.querySelectorAll<HTMLElement>('[data-count]').forEach(countUp);
    };

    if (reduce || !('IntersectionObserver' in window)) {
      document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => show(el, 0));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        let rank = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          io.unobserve(entry.target);
          show(entry.target as HTMLElement, rank * STAGGER_MS);
          rank += 1;
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );

    const scan = () =>
      document
        .querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)')
        .forEach((el) => io.observe(el));
    scan();

    /* Les filtres (tags, recherche) ajoutent des cartes après coup : on les suit aussi. */
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}
