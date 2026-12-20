import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isLocale, localePath, pick, pickNullable, type Locale } from '@/i18n/config';
import { t } from '@/i18n/dictionary';
import {
  getProfile,
  getPublishedLabs,
  getPublishedProjects,
  getPublishedSeries,
  getSettings,
} from '@/lib/queries';
import { LabCard, ProjectCard } from '@/components/public/Cards';
import { SkillExplorer } from '@/components/public/SkillExplorer';
import { HeroPipeline } from '@/components/public/HeroPipeline';

import { buildMetadata } from '@/lib/metadata';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale === 'en' ? 'en' : 'fr';
  const settings = await getSettings();
  return buildMetadata({
    locale: loc,
    path: '/',
    title: settings?.seoTitle || settings?.fullName || 'Portfolio',
    description: (loc === 'en' ? settings?.seoDescEn : settings?.seoDesc) || settings?.tagline || '',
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

  /* Les compteurs viennent de la base : jamais de chiffre écrit en dur. */
  const stats = [
    { value: labs.length, label: t(locale, 'statLabs') },
    { value: projects.length, label: t(locale, 'statProjects') },
    { value: series.length, label: t(locale, 'statSeries') },
  ];

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-12 sm:px-6 sm:pt-16">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:items-center">
          <div>
            <p className="mono-label">
              <span className="hex-index">0x00</span> · {settings?.location ?? ''}
            </p>

            <h1 className="font-display mt-4 text-5xl leading-[1.02] font-extrabold tracking-tight text-balance sm:text-6xl">
              {heroTitle}
            </h1>

            {heroSubtitle && (
              <p
                className="mt-5 max-w-xl text-lg leading-relaxed text-pretty sm:text-xl"
                style={{ color: '#b8c0ca' }}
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
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <ul className="grid grid-cols-2 gap-px sm:grid-cols-3" style={{ background: 'var(--s-line)' }}>
          {stats.map((stat) => (
            <li key={stat.label} className="p-5" style={{ background: 'var(--s-bg)' }}>
              <p className="font-display text-3xl font-extrabold sm:text-4xl">
                {String(stat.value).padStart(2, '0')}
              </p>
              <p className="mono-label mt-1">{stat.label}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* ── Derniers labs ────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-xl font-extrabold tracking-tight">
            <span className="hex-index mr-2 text-base">0x01</span>
            {t(locale, 'latestLabs')}
          </h2>
          <Link href={localePath(locale, '/labs')} className="mono-label hover:text-[var(--s-text)]">
            {t(locale, 'seeAll')} →
          </Link>
        </div>

        {latestLabs.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--s-muted)' }}>
            {t(locale, 'noLabs')}
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {latestLabs.map((lab) => (
              <LabCard key={lab.id} lab={lab} locale={locale} />
            ))}
          </ul>
        )}
      </section>

      {/* ── Réalisations ─────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-xl font-extrabold tracking-tight">
            <span className="hex-index mr-2 text-base">0x02</span>
            {t(locale, 'featuredProjects')}
          </h2>
          <Link
            href={localePath(locale, '/projets')}
            className="mono-label hover:text-[var(--s-text)]"
          >
            {t(locale, 'seeAll')} →
          </Link>
        </div>

        {shown.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--s-muted)' }}>
            {t(locale, 'noProjects')}
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((project) => (
              <ProjectCard key={project.id} project={project} locale={locale} />
            ))}
          </ul>
        )}
      </section>

      {/* ── Compétences ──────────────────────────────────────────────── */}
      {profile.skills.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
          <h2 className="font-display mb-5 text-xl font-extrabold tracking-tight">
            <span className="hex-index mr-2 text-base">0x03</span>
            {t(locale, 'skills')}
          </h2>
          <SkillExplorer
            skills={profile.skills.slice(0, 28).map((skill) => ({
              id: skill.id,
              name: skill.name,
              category: pick(locale, skill.category, skill.categoryEn),
              description: pickNullable(locale, skill.description, skill.descriptionEn),
            }))}
            labels={{
              hint: t(locale, 'skillHint'),
              close: t(locale, 'skillClose'),
              noDescription: t(locale, 'skillNoDescription'),
            }}
          />
          <p className="mt-5">
            <Link href={localePath(locale, '/a-propos')} className="ghost-btn">
              {t(locale, 'navAbout')}
            </Link>
          </p>
        </section>
      )}
    </>
  );
}
