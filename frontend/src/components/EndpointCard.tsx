import type { AuditResult } from '../types/audit';

interface EndpointCardProps {
  item: AuditResult;
  onRemove: (url: string) => void;
}

export function EndpointCard({ item, onRemove }: EndpointCardProps) {
  // Escala visual de latencia (0 ms a 1200 ms)
  const latencyPct = Math.min(100, Math.round((item.latency_ms / 1200) * 100));
  const latencyLevel =
    item.latency_ms < 250 ? 'fast' : item.latency_ms < 650 ? 'moderate' : 'slow';

  const sslBadgeClass = !item.ssl_valid
    ? 'badge-danger'
    : (item.ssl_days_remaining ?? 0) < 15
    ? 'badge-warn'
    : 'badge-ok';

  return (
    <article className="sentinel-card">
      <div className="card-top">
        <div className="status-group">
          <span
            className={`traffic-light ${item.is_up ? 'is-online' : 'is-offline'}`}
            title={item.is_up ? 'Servicio Operativo' : 'Servicio Caído'}
          />
          <div>
            <h3 className="card-title">{item.name}</h3>
            <a href={item.url} target="_blank" rel="noopener noreferrer" className="card-url">
              {item.url}
            </a>
          </div>
        </div>

        <button
          type="button"
          className="remove-btn"
          onClick={() => onRemove(item.url)}
          title="Eliminar objetivo"
        >
          ✕
        </button>
      </div>

      <div className="metrics-row">
        <span className={`status-pill ${item.is_up ? 'pill-up' : 'pill-down'}`}>
          {item.is_up ? `HTTP ${item.status_code} OK` : item.status_code ? `HTTP ${item.status_code}` : 'SIN RESPUESTA'}
        </span>

        <span className={`status-pill ${sslBadgeClass}`}>
          {item.ssl_valid
            ? `SSL Válido · ${item.ssl_days_remaining} días`
            : 'SSL Inválido / HTTP'}
        </span>
      </div>

      <div className="latency-box">
        <div className="latency-header">
          <span>Latencia de respuesta</span>
          <strong>{item.latency_ms} ms</strong>
        </div>
        <div className="latency-track">
          <div
            className={`latency-fill ${latencyLevel}`}
            style={{ width: `${Math.max(6, latencyPct)}%` }}
          />
        </div>
      </div>

      <div className="card-footer">
        <span>Emisor SSL: {item.ssl_issuer || 'No disponible'}</span>
        {item.error && <span className="error-text">{item.error}</span>}
      </div>
    </article>
  );
}
