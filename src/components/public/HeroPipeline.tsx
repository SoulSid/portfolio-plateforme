/**
 * Visuel du hero : un flux de données schématisé (sources → Kafka → Spark → sorties),
 * parcouru par des paquets animés en CSS pur. Purement décoratif pour les lecteurs
 * d'écran (une description courte suffit) ; l'animation s'arrête si l'utilisateur
 * a demandé moins de mouvement.
 */
export function HeroPipeline({ label, alerts }: { label: string; alerts: string }) {
  return (
    <figure className="pipeline panel spot-card" data-spot role="img" aria-label={label}>
      <p className="mono-label mb-4">
        <span className="hex-index">{'//'}</span> flux.live
      </p>

      <div className="grid grid-cols-3 gap-2">
        <span className="pipe-node">CDR</span>
        <span className="pipe-node">API</span>
        <span className="pipe-node">Logs</span>
      </div>

      <div className="pipe-wire">
        <span className="pipe-packet" />
      </div>

      <span className="pipe-node pipe-node--accent">Kafka · ingestion</span>

      <div className="pipe-wire">
        <span className="pipe-packet" style={{ animationDelay: '0.8s' }} />
      </div>

      <span className="pipe-node">Spark · scoring</span>

      <div className="pipe-wire">
        <span className="pipe-packet" style={{ animationDelay: '1.6s' }} />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <span className="pipe-node">Elasticsearch</span>
        <span className="pipe-node" style={{ color: 'var(--s-accent)' }}>
          {alerts} <span className="pipe-blink">▲</span>
        </span>
      </div>
    </figure>
  );
}
