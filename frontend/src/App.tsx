import { useCallback, useEffect, useState } from 'react';
import { AddTargetForm } from './components/AddTargetForm';
import { EndpointCard } from './components/EndpointCard';
import { createTarget, deleteTarget, fetchAuditResults } from './services/sentinelApi';
import type { AuditResult, TargetPayload } from './types/audit';
import './App.css';

export default function App() {
  const [results, setResults] = useState<AuditResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<string>('--:--:--');

  const runAudit = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAuditResults();
      setResults(data);
      setLastChecked(new Date().toLocaleTimeString('es-EC'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de conexión con FastAPI');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    runAudit();
    const interval = setInterval(runAudit, 60000);
    return () => clearInterval(interval);
  }, [runAudit]);

  const handleAdd = async (payload: TargetPayload) => {
    setError(null);
    try {
      await createTarget(payload);
      await runAudit();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al agregar URL');
    }
  };

  const handleRemove = async (url: string) => {
    setError(null);
    try {
      await deleteTarget(url);
      await runAudit();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al eliminar URL');
    }
  };

  const onlineCount = results.filter((r) => r.is_up).length;
  const avgLatency = results.length
    ? Math.round(results.reduce((acc, r) => acc + r.latency_ms, 0) / results.length)
    : 0;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <span className="brand-badge">FASTAPI + REACT // OBSERVABILITY</span>
          <h1>Uptime Sentinel</h1>
          <p className="subtitle">
            Auditoría paralela de disponibilidad HTTP, latencia de red y vigencia de certificados SSL
          </p>
        </div>

        <div className="actions-bar">
          <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
            Último escaneo: {lastChecked}
          </span>
          <button type="button" className="refresh-btn" onClick={runAudit} disabled={loading}>
            {loading ? 'Escaneando...' : '↻ Auditar Ahora'}
          </button>
        </div>
      </header>

      <section className="summary-strip">
        <div className="summary-tile">
          <div className="summary-label">Servicios Activos</div>
          <div className="summary-value" style={{ color: '#34d399' }}>
            {onlineCount} / {results.length}
          </div>
        </div>
        <div className="summary-tile">
          <div className="summary-label">Latencia Media</div>
          <div className="summary-value" style={{ color: '#38bdf8' }}>
            {avgLatency} ms
          </div>
        </div>
        <div className="summary-tile">
          <div className="summary-label">Certificados SSL OK</div>
          <div className="summary-value" style={{ color: '#c084fc' }}>
            {results.filter((r) => r.ssl_valid).length} / {results.length}
          </div>
        </div>
      </section>

      <AddTargetForm onAdd={handleAdd} disabled={loading} />

      {error && <div className="alert-banner">{error}</div>}

      <main className="cards-grid">
        {results.map((item) => (
          <EndpointCard key={item.url} item={item} onRemove={handleRemove} />
        ))}
      </main>
    </div>
  );
}
