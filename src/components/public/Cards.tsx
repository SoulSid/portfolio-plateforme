import Link from 'next/link';
import { localePath, pick, type Locale } from '@/i18n/config';
import { t } from '@/i18n/dictionary';
import { ymd, year, type DateLike } from '@/lib/dates';

/** Identifiant court et stable, façon référence de dossier : R-4F2A. */
export function refCode(prefix: string, id: string) {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return `${prefix}-${hash.toString(16).toUpperCase().padStart(4, '0').slice(0, 4)}`;
}

export interface LabCardData {
  id: string;
  slug: string;
  title: string;
  titleEn: string | null;
  objective: string;
  summaryEn: string | null;
  dayNumber: number | null;
  durationHours: number | null;
  difficulty: number | null;
  publishedAt: Date | string | null;
  tags: { id: string; name: string; nameEn: string | null }[];
}

export function LabCard({ lab, locale }: { lab: LabCardData; locale: Locale }) {
  return (
    <li data-reveal data-spot className="spot-card panel flex flex-col gap-3 p-4 transition-colors hover:border-[var(--s-accent)]">
      <div className="flex items-center justify-between gap-3">
        <span className="hex-index text-[0.625rem] tracking-[0.14em]">
          {refCode('R', lab.id)}
        </span>
        <span className="mono-label">{ymd(lab.publishedAt)}</span>
      </div>

      <h3 className="font-display text-lg leading-snug font-bold">
        <Link href={localePath(locale, `/labs/${lab.slug}`)} className="hover:text-[var(--s-accent)]">
          {pick(locale, lab.title, lab.titleEn)}
        </Link>
      </h3>

      <p className="line-clamp-3 text-sm" style={{ color: 'var(--s-muted)' }}>
        {pick(locale, lab.objective, lab.summaryEn)}
      </p>

      <p className="mono-label mt-auto flex flex-wrap gap-x-3">
        {lab.dayNumber !== null && (
          <span>
            {t(locale, 'day')} {lab.dayNumber}
          </span>
        )}
        {lab.durationHours !== null && (
          <span>
            {lab.durationHours} {t(locale, 'hours')}
          </span>
        )}
        {lab.difficulty !== null && <span>{lab.difficulty}/5</span>}
      </p>
    </li>
  );
}

export interface ProjectCardData {
  id: string;
  slug: string;
  title: string;
  titleEn: string | null;
  summary: string;
  summaryEn: string | null;
  client: string | null;
  role?: string | null;
  startedAt?: DateLike;
  finishedAt?: DateLike;
  publishedAt: Date | string | null;
  tags: { id: string; name: string; nameEn: string | null }[];
}

/**
 * Période réelle du projet, saisie dans l'admin (Début / Fin) : « 2025 », « 2024 — 2025 »,
 * « 2025 — en cours ». Sans date de début, rien n'est affiché : la date de publication
 * n'est pas la date du projet et ne doit pas s'y substituer.
 */
function projectPeriod(project: ProjectCardData, locale: Locale): string {
  const start = year(project.startedAt);
  if (!start) return '';
  const end = year(project.finishedAt);
  if (!end) return `${start} — ${t(locale, 'ongoing')}`;
  return start === end ? start : `${start} — ${end}`;
}

export function ProjectCard({ project, locale }: { project: ProjectCardData; locale: Locale }) {
  const period = projectPeriod(project, locale);
  const title = pick(locale, project.title, project.titleEn);

  return (
    <li data-reveal data-spot className="project-card spot-card panel group relative flex flex-col gap-3 p-5">
      {(project.client || period) && (
        <div className="flex items-center justify-between gap-3">
          <span className="hex-index text-[0.6875rem] tracking-[0.12em] uppercase">
            {project.client ?? ''}
          </span>
          {period && <span className="mono-label">{period}</span>}
        </div>
      )}

      <h3 className="font-display text-lg leading-snug font-bold">
        {/* Le lien couvre toute la carte (::after), sans imbriquer de liens. */}
        <Link
          href={localePath(locale, `/projets/${project.slug}`)}
          className="project-card-link group-hover:text-[var(--s-accent)]"
        >
          {title}
        </Link>
      </h3>

      <p className="text-sm leading-relaxed" style={{ color: 'var(--s-soft)' }}>
        {pick(locale, project.summary, project.summaryEn)}
      </p>

      {project.role && (
        <p className="text-sm" style={{ color: 'var(--s-muted)' }}>
          <span className="mono-label mr-2">{t(locale, 'projectRole')}</span>
          {project.role}
        </p>
      )}

      <div className="mt-auto flex items-end justify-between gap-3 pt-2">
        {project.tags.length > 0 ? (
          <ul className="flex flex-wrap gap-1.5">
            {project.tags.slice(0, 4).map((tag) => (
              <li key={tag.id} className="tag-chip">
                {pick(locale, tag.name, tag.nameEn)}
              </li>
            ))}
          </ul>
        ) : (
          <span />
        )}
        <span
          aria-hidden="true"
          className="hex-index text-base transition-transform group-hover:translate-x-1"
        >
          →
        </span>
      </div>
    </li>
  );
}
