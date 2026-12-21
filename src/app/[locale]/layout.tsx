import { notFound } from 'next/navigation';
import { LOCALES, isLocale } from '@/i18n/config';
import { t } from '@/i18n/dictionary';
import { getSettings } from '@/lib/queries';
import { Header, Footer } from '@/components/public/Chrome';
import { RevealOnScroll } from '@/components/public/RevealOnScroll';

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function PublicLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const settings = await getSettings();
  const name = settings?.fullName ?? '';

  return (
    <div className="site flex min-h-svh flex-col">
      {/* Applique l'habillage et le mode (clair/sombre) mémorisés avant le premier rendu :
          pas de clignotement. Sans choix mémorisé, le mode suit le réglage du système. */}
      <script
        dangerouslySetInnerHTML={{
          __html: `(()=>{var d=document.documentElement;d.classList.add('js');var s='octet',m='dark';try{var a=localStorage.getItem('skin');if(a==='bitfield')s=a;var b=localStorage.getItem('mode');if(b==='light'||b==='dark')m=b;else if(matchMedia('(prefers-color-scheme: light)').matches)m='light'}catch(e){}d.dataset.skin=s;d.dataset.mode=m})()`,
        }}
      />

      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:bg-[var(--s-panel)] focus:px-3 focus:py-2 focus:font-mono focus:text-xs"
      >
        {t(locale, 'skipToContent')}
      </a>

      <RevealOnScroll />
      <Header locale={locale} name={name} />
      <main id="contenu" className="flex-1">
        {children}
      </main>
      <Footer
        locale={locale}
        name={name}
        email={settings?.email}
        location={settings?.location}
        socials={(settings?.socials ?? null) as Record<string, unknown> | null}
      />
    </div>
  );
}
