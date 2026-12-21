'use client';

import { useEffect, useState } from 'react';

export type Mode = 'dark' | 'light';

/**
 * Bascule clair / sombre, indépendante de l'habillage (Ambre / Acide).
 * Le choix est écrit sur <html data-mode> et mémorisé ; un script inline dans le
 * layout l'applique avant le premier rendu. Sans choix mémorisé, le mode suit le
 * réglage du système. Le bouton affiche le mode vers lequel il bascule.
 */
export function ModeSwitcher({ label, names }: { label: string; names: Record<Mode, string> }) {
  const [mode, setMode] = useState<Mode>('dark');

  useEffect(() => {
    if (document.documentElement.dataset.mode === 'light') setMode('light');
  }, []);

  const next: Mode = mode === 'dark' ? 'light' : 'dark';

  const toggle = () => {
    setMode(next);
    document.documentElement.dataset.mode = next;
    try {
      localStorage.setItem('mode', next);
    } catch {
      /* stockage indisponible : le choix vaut pour la page courante */
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={mode === 'light'}
      aria-label={`${label} : ${names[mode]} → ${names[next]}`}
      title={`${label} : ${names[next]}`}
      className="switch-btn"
    >
      {next === 'light' ? (
        <svg
          aria-hidden="true"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      )}
      <span className="hidden sm:inline">{names[next]}</span>
    </button>
  );
}
