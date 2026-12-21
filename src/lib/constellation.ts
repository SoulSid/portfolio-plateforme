/**
 * Construit la carte « Constellation » de l'accueil à partir des données publiées :
 * un nœud central (le profil), les domaines de compétence en anneau, les labs et
 * les projets de part et d'autre. Un lab ou un projet est relié à un domaine quand
 * l'un de ses tags correspond au nom du domaine ou à une compétence de ce domaine
 * (« Kafka » ↔ « Kafka (KRaft) », « Reverse engineering » ↔ le domaine du même nom).
 * Aucun lien n'est écrit à la main : ajouter un tag dans l'admin suffit.
 */

export type ConstellationKind = 'core' | 'dom' | 'lab' | 'proj';

export interface ConstellationNode {
  id: string;
  kind: ConstellationKind;
  label: string;
  meta: string;
  title: string;
  text: string;
  href: string;
}

export interface ConstellationData {
  nodes: ConstellationNode[];
  edges: [string, string][];
}

interface ItemInput {
  id: string;
  label: string;
  meta: string;
  text: string;
  href: string;
  tags: string[];
}

interface DomainInput {
  name: string;
  skills: string[];
}

const MAX_DOMAINS = 6;

/** Minuscules, sans accents, découpé en mots : « Kafka (KRaft) » → ["kafka", "kraft"]. */
function words(value: string): string[] {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9.+#]+/)
    .filter(Boolean);
}

/** Vrai si les mots du tag apparaissent, consécutifs, dans les mots de la référence. */
function contains(reference: string[], tag: string[]): boolean {
  if (tag.length === 0 || tag.length > reference.length) return false;
  for (let start = 0; start + tag.length <= reference.length; start++) {
    if (tag.every((word, i) => reference[start + i] === word)) return true;
  }
  return false;
}

/* Abréviations courantes saisies comme tags. */
const ALIASES: Record<string, string> = {
  ia: 'intelligence artificielle',
  ai: 'artificial intelligence',
  ml: 'machine learning',
};

function matches(domain: DomainInput, tag: string): boolean {
  const tagWords = words(ALIASES[tag.trim().toLowerCase()] ?? tag);
  return [domain.name, ...domain.skills].some((ref) => contains(words(ref), tagWords));
}

export function buildConstellation(input: {
  core: { label: string; meta: string; title: string; text: string; href: string };
  domains: DomainInput[];
  domainHref: string;
  labs: ItemInput[];
  projects: ItemInput[];
}): ConstellationData {
  const items = [
    ...input.labs.map((item) => ({ ...item, kind: 'lab' as const })),
    ...input.projects.map((item) => ({ ...item, kind: 'proj' as const })),
  ];

  /* Domaines retenus : les plus reliés aux labs et projets affichés, puis les plus fournis. */
  const scored = input.domains.map((domain, index) => ({
    domain,
    index,
    linked: items.filter((item) => item.tags.some((tag) => matches(domain, tag))).map((i) => i.id),
  }));
  const kept = [...scored]
    .sort(
      (a, b) =>
        b.linked.length - a.linked.length ||
        b.domain.skills.length - a.domain.skills.length ||
        a.index - b.index,
    )
    .slice(0, MAX_DOMAINS)
    .sort((a, b) => a.index - b.index);

  const nodes: ConstellationNode[] = [{ id: 'core', kind: 'core', ...input.core }];
  const edges: [string, string][] = [];

  kept.forEach(({ domain }, i) => {
    const id = `dom-${i}`;
    nodes.push({
      id,
      kind: 'dom',
      label: domain.name,
      meta: String(domain.skills.length).padStart(2, '0'),
      title: domain.name,
      text: domain.skills.join(', '),
      href: input.domainHref,
    });
    edges.push(['core', id]);
  });

  for (const item of items) {
    nodes.push({
      id: item.id,
      kind: item.kind,
      label: item.label,
      meta: item.meta,
      title: item.label,
      text: item.text,
      href: item.href,
    });
    let linked = false;
    kept.forEach(({ linked: ids }, i) => {
      if (ids.includes(item.id)) {
        edges.push([item.id, `dom-${i}`]);
        linked = true;
      }
    });
    /* Un élément sans domaine reconnu reste rattaché au profil plutôt que flottant. */
    if (!linked) edges.push([item.id, 'core']);
  }

  return { nodes, edges };
}
