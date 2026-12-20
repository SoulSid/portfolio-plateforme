'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export type NavItem = { href: string; label: string; code: string };

/** Vrai si le lien correspond à la page courante (ou à une de ses sous-pages). */
function isActive(pathname: string, href: string): boolean {
  if (href === '/' || href === '/en') return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Navigation principale.
 * - Écran large : liens en ligne, page courante soulignée en accent.
 * - Mobile : bouton « Menu » qui déplie un panneau plein largeur,
 *   refermé automatiquement à chaque changement de page.
 */
export function NavLinks({
  items,
  label,
  openLabel,
  closeLabel,
}: {
  items: NavItem[];
  label: string;
  openLabel: string;
  closeLabel: string;
}) {
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      {/* ── Écran large ── */}
      <nav aria-label={label} className="order-2 ml-8 hidden md:block">
        <ul className="flex items-center gap-6">
          {items.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className="nav-link"
                  data-active={active || undefined}
                >
                  <span className="hex-index">{item.code}</span>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* ── Mobile ── */}
      {/* Le conteneur porte md:hidden : la classe .nav-toggle fixe son propre display,
          qui l'emporterait sur l'utilitaire Tailwind posé sur le bouton lui-même. */}
      <div className="order-3 md:hidden">
      <button
        type="button"
        className="nav-toggle"
        aria-expanded={open}
        aria-controls="menu-mobile"
        onClick={() => setOpen((v) => !v)}
      >
        <span aria-hidden="true" className="nav-toggle-icon" data-open={open || undefined}>
          <span />
          <span />
        </span>
        {open ? closeLabel : openLabel}
      </button>
      </div>

      {open && (
        <nav id="menu-mobile" aria-label={label} className="order-4 w-full md:hidden">
          <ul className="nav-mobile">
            {items.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className="nav-mobile-link"
                    data-active={active || undefined}
                  >
                    <span className="hex-index">{item.code}</span>
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </>
  );
}
