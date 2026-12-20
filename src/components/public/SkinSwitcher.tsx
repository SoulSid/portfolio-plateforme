'use client';

import { useEffect, useState } from 'react';

export type Skin = 'octet' | 'bitfield';

/* Pastille de couleur de chaque habillage : on voit ce qu'on choisit. */
const SWATCH: Record<Skin, string> = {
  octet: '#f0a500',
  bitfield: '#c5f82a',
};

/**
 * Bascule entre les deux directions visuelles, en un seul bouton.
 * Le choix est écrit sur <html data-skin> et mémorisé ; un script inline dans
 * le layout l'applique avant le premier rendu pour éviter tout clignotement.
 */
export function SkinSwitcher({
  label,
  names,
}: {
  label: string;
  names: Record<Skin, string>;
}) {
  const [skin, setSkin] = useState<Skin>('octet');

  useEffect(() => {
    const current = document.documentElement.dataset.skin;
    if (current === 'bitfield' || current === 'octet') setSkin(current);
  }, []);

  const next: Skin = skin === 'octet' ? 'bitfield' : 'octet';

  const toggle = () => {
    setSkin(next);
    document.documentElement.dataset.skin = next;
    try {
      localStorage.setItem('skin', next);
    } catch {
      /* stockage indisponible : le choix vaut pour la page courante */
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`${label} : ${names[skin]} → ${names[next]}`}
      title={`${label} : ${names[next]}`}
      className="switch-btn"
    >
      <span
        aria-hidden="true"
        className="inline-block h-2.5 w-2.5 rounded-full"
        style={{ background: SWATCH[skin] }}
      />
      {names[skin]}
    </button>
  );
}
