import type { AuditResult, TargetPayload } from '../types/audit';

const API_BASE = import.meta.env.VITE_API_URL || '';

export async function fetchAuditResults(): Promise<AuditResult[]> {
  const res = await fetch(`${API_BASE}/api/audit`);
  if (!res.ok) throw new Error('Error al consultar la auditoría de servidores');
  return res.json();
}

export async function createTarget(payload: TargetPayload): Promise<void> {
  const res = await fetch(`${API_BASE}/api/targets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.detail || 'No se pudo registrar el objetivo');
  }
}

export async function deleteTarget(url: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/targets?url=${encodeURIComponent(url)}`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('No se pudo eliminar el objetivo');
}
