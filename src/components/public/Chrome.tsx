import Link from 'next/link';
import { localePath, type Locale } from '@/i18n/config';
import { t } from '@/i18n/dictionary';
import { SkinSwitcher } from './SkinSwitcher';
import { ModeSwitcher } from './ModeSwitcher';
import { LangSwitcher } from './LangSwitcher';
import { NavLinks, type NavItem } from './NavLinks';

/* Trame binaire décorative : « FICHIER VIVANT » puis des octets, en boucle. */
const TAPE = `01000110 01001001 01000011 01001000 01001001 01000101 01010010 00100000 2F 2F 20 43 4F 4E 54 49 4E 55 4F 55 53 20 50 55 42 4C 49 53 48 49 4E 47 20 2F 2F 20 `;

export function Header({ locale, name }: { locale: Locale; name: string }) {
  /* Numérotation hexadécimale continue, alignée sur les titres de section (0x00, 0x01…). */
  const nav: NavItem[] = [
    { href: localePath(locale, '/'), label: t(locale, 'navHome'), code: '00' },
    { href: localePath(locale, '/projets'), label: t(locale, 'navProjects'), code: '01' },
    { href: localePath(locale, '/labs'), label: t(locale, 'navLabs'), code: '02' },
    { href: localePath(locale, '/a-propos'), label: t(locale, 'navAbout'), code: '03' },
    { href: localePath(locale, '/contact'), label: t(locale, 'navContact'), code: '04' },
  ];

  return (
    <header
      className="sticky top-0 z-40 backdrop-blur"
      style={{
        borderBottom: '1px solid var(--s-line)',
        background: 'color-mix(in srgb, var(--s-bg) 88%, transparent)',
      }}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-3 px-4 py-3 sm:px-6">
        <Link
          href={localePath(locale, '/')}
          className="font-display order-1 text-sm font-extrabold tracking-tight uppercase"
        >
          {name}
        </Link>

        <NavLinks
          items={nav}
          label={t(locale, 'navLabel')}
          openLabel={t(locale, 'menuOpen')}
          closeLabel={t(locale, 'menuClose')}
        />

        <div className="order-2 ml-auto flex items-center gap-2 md:order-3">
          <SkinSwitcher
            label={t(locale, 'themeLabel')}
            names={{ octet: t(locale, 'skinOctet'), bitfield: t(locale, 'skinBitfield') }}
          />
          <ModeSwitcher
            label={t(locale, 'modeLabel')}
            names={{ dark: t(locale, 'modeDark'), light: t(locale, 'modeLight') }}
          />
          <LangSwitcher locale={locale} label={t(locale, 'langLabel')} />
        </div>
      </div>

      <div className="tape hidden sm:block" aria-hidden="true">
        <span className="tape-inner">{TAPE.repeat(6)}</span>
      </div>
    </header>
  );
}

const SOCIAL_LABELS: Record<string, string> = {
  github: 'GitHub',
  linkedin: 'LinkedIn',
  x: 'X',
};

export function Footer({
  locale,
  name,
  email,
  location,
  socials,
}: {
  locale: Locale;
  name: string;
  email?: string | null;
  location?: string | null;
  socials?: Record<string, unknown> | null;
}) {
  const year = new Date().getFullYear();
  /* Seuls les réseaux renseignés dans l'admin (Paramètres) s'affichent. */
  const links = Object.entries(socials ?? {}).filter(
    (entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].trim() !== '',
  );

  return (
    <footer className="mt-24" style={{ borderTop: '1px solid var(--s-line)' }}>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-lg font-extrabold tracking-tight">{name}</p>
          {location && (
            <p className="mt-1 text-sm" style={{ color: 'var(--s-muted)' }}>
              {location}
            </p>
          )}
          <Link href={localePath(locale, '/contact')} className="accent-btn mt-5">
            {t(locale, 'contactCta')}
          </Link>
        </div>

        {email && (
          <div>
            <p className="mono-label mb-2">{t(locale, 'footerEmail')}</p>
            <a href={`mailto:${email}`} className="footer-link">
              {email}
            </a>
          </div>
        )}

        {links.length > 0 && (
          <div>
            <p className="mono-label mb-2">{t(locale, 'footerElsewhere')}</p>
            <ul className="space-y-1">
              {links.map(([key, url]) => (
                <li key={key}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className="footer-link">
                    {SOCIAL_LABELS[key] ?? key} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div style={{ borderTop: '1px solid var(--s-line)' }}>
        <p className="mono-label mx-auto max-w-6xl px-4 py-4 sm:px-6">
          © {year} — {name}
        </p>
      </div>
    </footer>
  );
}
