'use client';

import { useEffect, useRef } from 'react';

const GLYPHS = '0123456789ABCDEF';
const DURATION_MS = 1100;

/**
 * Effet « décodage » : chaque lettre défile en caractères hexadécimaux avant de
 * se fixer, de gauche à droite. Le texte final est rendu côté serveur (lisible
 * sans JavaScript et par les moteurs de recherche) ; l'effet ne joue qu'une fois,
 * et jamais si l'utilisateur a demandé moins d'animations.
 */
export function ScrambleText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / DURATION_MS);
      const fixed = Math.floor(progress * text.length);
      let out = '';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        out += i < fixed || ch === ' ' ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      el.textContent = out;
      if (progress < 1) frame = requestAnimationFrame(tick);
      else el.textContent = text;
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      el.textContent = text;
    };
  }, [text]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true">
        {text}
      </span>
    </>
  );
}
