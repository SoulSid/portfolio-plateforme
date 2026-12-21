import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isLocale, localePath, pick, type Locale } from '@/i18n/config';
import { t } from '@/i18n/dictionary';
import {
  getProfile,
  getPublishedLabs,
  getPublishedProjects,
  getPublishedSeries,
  getSettings,
} from '@/lib/queries';
import { refCode } from '@/components/public/Cards';
import { Constellation } from '@/components/public/Constellation';
import { buildConstellation } from '@/lib/constellation';
import { HeroPipeline } from '@/components/public/HeroPipeline';
import { ScrambleText } from '@/components/public/ScrambleText';

import { buildMetadata } from '@/lib/metadata';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale === 'en' ? 'en' : 'fr';
  const settings = await getSettings();
  return buildMetadata({
    locale: loc,
    path: '/',
    title: settings?.seoTitle || settings?.fullName || 'Portfolio',
    description:
      (loc === 'en' ? settings?.seoDescEn : settings?.seoDesc) || settings?.tagline || '',
    meta: settings?.location ?? '',
  });
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;

  const [settings, labs, projects, series, profile] = await Promise.all([
    getSettings(),
    getPublishedLabs(),
    getPublishedProjects(),
    getPublishedSeries(),
    getProfile(),
  ]);

  const latestLabs = labs.slice(0, 4);
  const featured = projects.filter((p) => p.featured).slice(0, 3);
  const shown = featured.length > 0 ? featured : projects.slice(0, 3);

  /* Le slogan est saisi d'un bloc dans l'admin (« Data Engineer — pipelines… »).
     On le coupe au premier tiret long : avant = titre court, après = sous-titre. */
  const tagline = pick(locale, settings?.tagline ?? '', settings?.taglineEn);
  const [rawTitle, ...rest] = tagline.split(/\s+[—–]\s+/);
  const heroTitle = rawTitle.trim();
  const restText = rest.join(' — ').trim();
  const heroSubtitle = restText ? restText.charAt(0).toUpperCase() + restText.slice(1) : '';

  /* Numérotation hexadécimale des sections (le hero porte 0x00). */
  const hex = (n: number) => `0x${n.toString(16).padStart(2, '0').toUpperCase()}`;

  /* Les compteurs viennent de la base : jamais de chiffre écrit en dur.
     Un compteur à zéro dessert plus qu'il ne renseigne : il n'est pas affiché. */
  const firstStart = profile.experiences.reduce<number | null>((min, exp) => {
    const time = new Date(exp.startDate).getTime(); // le cache sérialise les dates
    return Number.isNaN(time) ? min : min === null ? time : Math.min(min, time);
  }, null);
  const yearsOfExperience =
    firstStart === null ? 0 : Math.floor((Date.now() - firstStart) / (365.25 * 24 * 3600 * 1000));
  const domains = new Set(profile.skills.map((skill) => skill.category)).size;

  const stats = [
    { value: projects.length, label: t(locale, 'statProjects') },
    { value: yearsOfExperience, label: t(locale, 'statYears') },
    { value: domains, label: t(locale, 'statDomains') },
    { value: labs.length, label: t(locale, 'statLabs') },
    { value: series.length, label: t(locale, 'statSeries') },
  ]
    .filter((stat) => stat.value > 0)
    .slice(0, 4);

  /* Domaines de compétence, dans l'ordre de saisie, avec leurs compétences. */
  const domainMap = new Map<string, string[]>();
  for (const skill of profile.skills) {
    const name = pick(locale, skill.category, skill.categoryEn);
    domainMap.set(name, [...(domainMap.get(name) ?? []), skill.name]);
  }
  const domainCount = domainMap.size;

  const tagNames = (tags: { name: string; nameEn: string | null }[]) =>
    tags.map((tag) => pick(locale, tag.name, tag.nameEn));

  const constellation = buildConstellation({
    core: {
      label: heroTitle || settings?.fullName || '',
      meta: settings?.fullName ?? '',
      title: settings?.fullName ?? heroTitle,
      text: heroSubtitle,
      href: localePath(locale, '/a-propos'),
    },
    domains: [...domainMap].map(([name, skills]) => ({ name, skills })),
    domainHref: `${localePath(locale, '/a-propos')}#competences`,
    labs: latestLabs.map((lab) => ({
      id: lab.id,
      label: pick(locale, lab.title, lab.titleEn),
      meta: [
        refCode('R', lab.id),
        lab.durationHours !== null ? `${lab.durationHours} ${t(locale, 'hours')}` : null,
        lab.difficulty !== null ? `${lab.difficulty}/5` : null,
      ]
        .filter(Boolean)
        .join(' · '),
      text: pick(locale, lab.objective, lab.summaryEn),
      href: localePath(locale, `/labs/${lab.slug}`),
      tags: tagNames(lab.tags),
    })),
    projects: shown.map((project) => ({
      id: project.id,
      label: pick(locale, project.title, project.titleEn),
      meta: project.client || t(locale, 'mapKindProject'),
      text: pick(locale, project.summary, project.summaryEn),
      href: localePath(locale, `/projets/${project.slug}`),
      tags: tagNames(project.tags),
    })),
  });

  /* Classes écrites en entier : Tailwind ne détecte pas les noms construits. */
  const statCols: Record<number, string> = {
    1: 'sm:grid-cols-1',
    2: 'sm:grid-cols-2',
    3: 'sm:grid-cols-3',
    4: 'sm:grid-cols-4',
  };

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-12 sm:px-6 sm:pt-16">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:items-center">
          <div className="hero-seq">
            <p className="mono-label">
              <span className="hex-index">0x00</span> · {settings?.location ?? ''}
            </p>

            <h1 className="font-display mt-4 text-5xl leading-[1.02] font-extrabold tracking-tight text-balance sm:text-6xl">
              <ScrambleText text={heroTitle} />
            </h1>

            {heroSubtitle && (
              <p
                className="mt-5 max-w-xl text-lg leading-relaxed text-pretty sm:text-xl"
                style={{ color: 'var(--s-soft)' }}
              >
                {heroSubtitle}
              </p>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={localePath(locale, '/projets')} className="accent-btn">
                {t(locale, 'heroCtaProjects')}
              </Link>
              {settings?.cvUrl && (
                <a href={settings.cvUrl} download className="ghost-btn">
                  {t(locale, 'downloadCv')}
                </a>
              )}
            </div>
          </div>

          <HeroPipeline label={t(locale, 'pipelineLabel')} alerts={t(locale, 'pipelineAlerts')} />
        </div>
      </section>

      {/* ── Compteurs ────────────────────────────────────────────────── */}
      {stats.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
          <div data-reveal className="mb-5">
            <p className="mono-label">{t(locale, 'statsKicker')}</p>
            <h2 className="font-display mt-2 text-xl font-extrabold tracking-tight">
              <span className="hex-index mr-2 text-base">{hex(1)}</span>
              {t(locale, 'statsTitle')}
            </h2>
          </div>
          <ul
            className={`grid grid-cols-2 gap-px overflow-hidden rounded-xl border ${statCols[stats.length]}`}
            style={{ background: 'var(--s-line)', borderColor: 'var(--s-line)' }}
          >
            {stats.map((stat) => (
              <li
                key={stat.label}
                data-reveal
                className="p-5"
                style={{ background: 'var(--s-panel)' }}
              >
                <p
                  className="font-display text-3xl font-extrabold sm:text-4xl"
                  data-count={stat.value}
                >
                  {String(stat.value).padStart(2, '0')}
                </p>
                <p className="mono-label mt-1">{stat.label}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ── Constellation : labs, compétences et réalisations sur une seule carte ── */}
      {constellation.nodes.length > 1 && (
        <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
          <div data-reveal className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-display text-xl font-extrabold tracking-tight">
              <span className="hex-index mr-2 text-base">{hex(2)}</span>
              {t(locale, 'mapTitle')}
            </h2>
            <p className="text-sm" style={{ color: 'var(--s-muted)' }}>
              {t(locale, 'mapHint')}
            </p>
          </div>

          <Constellation
            data={constellation}
            labels={{
              labs: t(locale, 'mapLabs'),
              projects: t(locale, 'mapProjects'),
              profile: t(locale, 'mapProfile'),
              kinds: {
                core: t(locale, 'mapKindCore'),
                dom: t(locale, 'mapKindDomain'),
                lab: t(locale, 'mapKindLab'),
                proj: t(locale, 'mapKindProject'),
              },
              ctas: {
                core: t(locale, 'mapCtaCore'),
                dom: t(locale, 'mapCtaDomain'),
                lab: t(locale, 'mapCtaLab'),
                proj: t(locale, 'mapCtaProject'),
              },
              linked: t(locale, 'mapLinked'),
              noSelection: t(locale, 'mapNoSelection'),
              intro: t(locale, 'mapIntro')
                .replace('{labs}', String(latestLabs.length))
                .replace('{domains}', String(domainCount))
                .replace('{projects}', String(shown.length)),
              introText: t(locale, 'mapIntroText'),
              tryIt: t(locale, 'mapTry'),
              pause: t(locale, 'mapPause'),
              play: t(locale, 'mapPlay'),
              scroll: t(locale, 'mapScroll'),
            }}
          />

          <p className="mono-label mt-5 flex flex-wrap gap-x-6 gap-y-2">
            {latestLabs.length > 0 && (
              <Link href={localePath(locale, '/labs')} className="hover:text-[var(--s-text)]">
                {t(locale, 'mapAllLabs')} →
              </Link>
            )}
            <Link href={localePath(locale, '/projets')} className="hover:text-[var(--s-text)]">
              {t(locale, 'mapAllProjects')} →
            </Link>
            <Link href={localePath(locale, '/a-propos')} className="hover:text-[var(--s-text)]">
              {t(locale, 'seeProfile')} →
            </Link>
          </p>
        </section>
      )}
    </>
  );
}
