'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ConstellationData, ConstellationKind } from '@/lib/constellation';

export interface ConstellationLabels {
  labs: string;
  projects: string;
  profile: string;
  kinds: Record<ConstellationKind, string>;
  ctas: Record<ConstellationKind, string>;
  linked: string;
  noSelection: string;
  intro: string;
  introText: string;
  tryIt: string;
  pause: string;
  play: string;
  scroll: string;
}

/* Un tour complet de l'anneau de compétences, en secondes (sens anti-horaire). */
const TURN_SECONDS = 60;
/* Oscillation verticale des cartes, en % de la hauteur de la carte. */
const SWAY = 2.2;

/** Répartit n éléments entre deux bornes verticales (en %). */
function column(count: number, from: number, to: number): number[] {
  if (count <= 1) return [50];
  return Array.from({ length: count }, (_, i) => from + (i * (to - from)) / (count - 1));
}

/**
 * Carte mentale de l'accueil : profil au centre, domaines de compétence en
 * rotation lente, labs (gauche) et projets (droite) qui oscillent dans leur colonne.
 * Le mouvement se fige quand la souris ou le focus clavier est sur une étiquette,
 * tant qu'un élément est sélectionné, quand la carte sort de l'écran, et ne
 * démarre jamais si le visiteur a demandé moins d'animations.
 */
export function Constellation({
  data,
  labels,
}: {
  data: ConstellationData;
  labels: ConstellationLabels;
}) {
  const [sel, setSel] = useState<string | null>(null);
  const [hover, setHover] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(true);
  const [time, setTime] = useState(0);
  const mapRef = useRef<HTMLDivElement>(null);

  /* Préférence « réduire les animations », suivie en direct. */
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  /* Pas de calcul tant que la carte n'est pas à l'écran. */
  useEffect(() => {
    const el = mapRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = !reduced && !paused && !hover && sel === null && visible;

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setTime((value) => value + dt);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  const byId = useMemo(() => new Map(data.nodes.map((node) => [node.id, node])), [data.nodes]);
  const domains = data.nodes.filter((node) => node.kind === 'dom');
  const labs = data.nodes.filter((node) => node.kind === 'lab');
  const projects = data.nodes.filter((node) => node.kind === 'proj');

  /* Positions du moment, en % de la carte. */
  const positions = new Map<string, { x: number; y: number }>();
  positions.set('core', { x: 50, y: 50 });
  domains.forEach((node, i) => {
    const angle =
      ((-90 + (360 * i) / domains.length - (360 * time) / TURN_SECONDS) * Math.PI) / 180;
    positions.set(node.id, { x: 50 + 17 * Math.cos(angle), y: 50 + 34 * Math.sin(angle) });
  });
  column(labs.length, 21, 81).forEach((y, i) =>
    positions.set(labs[i].id, { x: 12, y: y + SWAY * Math.sin(time * 1.1 + i * 1.4) }),
  );
  column(projects.length, 27, 75).forEach((y, i) =>
    positions.set(projects[i].id, {
      x: 88,
      y: y + SWAY * Math.sin(time * 1.1 + Math.PI + i * 1.4),
    }),
  );

  const neighbours = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const [a, b] of data.edges) {
      if (!map.has(a)) map.set(a, new Set());
      if (!map.has(b)) map.set(b, new Set());
      map.get(a)!.add(b);
      map.get(b)!.add(a);
    }
    return map;
  }, [data.edges]);

  const near = sel ? new Set([sel, ...(neighbours.get(sel) ?? [])]) : null;
  const toggle = (id: string) => setSel((current) => (current === id ? null : id));

  /* Suggestion de départ : le domaine le plus relié. */
  const suggestion = [...domains].sort(
    (a, b) => (neighbours.get(b.id)?.size ?? 0) - (neighbours.get(a.id)?.size ?? 0),
  )[0];

  const selected = sel ? byId.get(sel) : undefined;
  const links = selected
    ? [...(neighbours.get(selected.id) ?? [])].map((id) => byId.get(id)!).filter(Boolean)
    : [];

  const hoverProps = {
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    onFocus: () => setHover(true),
    onBlur: () => setHover(false),
  };

  return (
    <div className="flex flex-wrap items-stretch gap-5">
      <div className="cst-frame min-w-0 flex-[999_1_640px]">
        <p className="mono-label px-4 pt-3 sm:hidden">{labels.scroll}</p>
        <div ref={mapRef} className="cst-map">
          <svg
            aria-hidden="true"
            className="cst-edges"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {data.edges.map(([a, b]) => {
              const A = positions.get(a);
              const B = positions.get(b);
              if (!A || !B) return null;
              const mx = (A.x + B.x) / 2;
              const hot = sel !== null && (a === sel || b === sel);
              return (
                <path
                  key={`${a}-${b}`}
                  d={`M${A.x} ${A.y} C${mx} ${A.y} ${mx} ${B.y} ${B.x} ${B.y}`}
                  className={hot ? 'cst-edge is-hot' : sel ? 'cst-edge is-dim' : 'cst-edge'}
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
          </svg>

          {labs.length > 0 && (
            <span className="mono-label cst-col" style={{ left: '12%', top: '6%' }}>
              {labels.labs}
            </span>
          )}
          {projects.length > 0 && (
            <span className="mono-label cst-col" style={{ left: '88%', top: '12%' }}>
              {labels.projects}
            </span>
          )}

          {data.nodes.map((node) => {
            const pos = positions.get(node.id);
            if (!pos) return null;
            const on = sel === node.id;
            const dim = near !== null && !near.has(node.id);
            const linked = near !== null && !on && near.has(node.id);
            return (
              <button
                key={node.id}
                type="button"
                data-kind={node.kind}
                title={node.label}
                aria-pressed={on}
                className={`cst-node${on ? ' is-on' : ''}${dim ? ' is-dim' : ''}${linked ? ' is-linked' : ''}`}
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                onClick={() => toggle(node.id)}
                {...hoverProps}
              >
                <span className="cst-meta">
                  {node.kind === 'core' ? labels.profile : node.meta}
                </span>
                <span className="cst-label">{node.label}</span>
              </button>
            );
          })}

          {!reduced && (
            <button
              type="button"
              className="switch-btn cst-pause"
              aria-pressed={paused}
              onClick={() => setPaused((value) => !value)}
            >
              {paused ? `▶ ${labels.play}` : `❚❚ ${labels.pause}`}
            </button>
          )}
        </div>
      </div>

      <aside aria-live="polite" className="panel flex flex-[1_1_280px] flex-col gap-3.5 p-6">
        {selected ? (
          <>
            <p className="hex-index text-[0.6875rem] tracking-[0.14em] uppercase">
              {labels.kinds[selected.kind]}
            </p>
            <h3 className="font-display text-xl leading-tight font-extrabold">{selected.title}</h3>
            {selected.text && (
              <p className="text-[0.9375rem] leading-relaxed" style={{ color: 'var(--s-soft)' }}>
                {selected.text}
              </p>
            )}
            {links.length > 0 && (
              <>
                <p className="mono-label mt-1">
                  {labels.linked} · {String(links.length).padStart(2, '0')}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {links.map((node) => (
                    <button
                      key={node.id}
                      type="button"
                      className="cst-link"
                      onClick={() => setSel(node.id)}
                    >
                      {node.kind === 'core' ? labels.profile : node.label}
                    </button>
                  ))}
                </div>
              </>
            )}
            <Link href={selected.href} className="accent-btn mt-auto self-start">
              {labels.ctas[selected.kind]}{'\u00a0'}→
            </Link>
          </>
        ) : (
          <>
            <p className="mono-label">{labels.noSelection}</p>
            <h3 className="font-display text-xl leading-tight font-extrabold">{labels.intro}</h3>
            {suggestion && (
              <>
                <p className="text-[0.9375rem] leading-relaxed" style={{ color: 'var(--s-soft)' }}>
                  {labels.introText
                    .replace('{domain}', suggestion.label)
                    .replace('{count}', String((neighbours.get(suggestion.id)?.size ?? 1) - 1))}
                </p>
                <button
                  type="button"
                  className="ghost-btn self-start"
                  onClick={() => setSel(suggestion.id)}
                >
                  {labels.tryIt} →
                </button>
              </>
            )}
          </>
        )}
      </aside>
    </div>
  );
}
