export interface AuditResult {
  name: string;
  url: string;
  is_up: boolean;
  status_code: number | null;
  latency_ms: number;
  ssl_valid: boolean;
  ssl_days_remaining: number | null;
  ssl_issuer: string | null;
  error?: string | null;
}

export interface TargetPayload {
  name: string;
  url: string;
}
