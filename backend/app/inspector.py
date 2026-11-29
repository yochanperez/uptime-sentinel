import socket
import ssl
import time
from datetime import datetime, timezone
from urllib.parse import urlparse
import httpx
from .schemas import AuditResult

def inspect_ssl(hostname: str, port: int = 443, timeout: float = 4.0) -> tuple[bool, int | None, str | None]:
    context = ssl.create_default_context()
    try:
        with socket.create_connection((hostname, port), timeout=timeout) as sock:
            with context.wrap_socket(sock, server_hostname=hostname) as ssock:
                cert = ssock.getpeercert()
                if not cert:
                    return False, None, None
                not_after = cert.get("notAfter")
                expiry = datetime.strptime(not_after, "%b %d %H:%M:%S %Y %Z").replace(tzinfo=timezone.utc)
                days_left = (expiry - datetime.now(timezone.utc)).days
                issuer_parts = dict(x[0] for x in cert.get("issuer", []))
                issuer_name = issuer_parts.get("organizationName") or issuer_parts.get("commonName")
                return days_left > 0, days_left, issuer_name
    except Exception:
        return False, None, None

async def audit_endpoint(name: str, url: str) -> AuditResult:
    parsed = urlparse(url)
    hostname = parsed.hostname or ""
    ssl_valid, ssl_days, ssl_issuer = (False, None, None)

    if parsed.scheme == "https" and hostname:
        ssl_valid, ssl_days, ssl_issuer = inspect_ssl(hostname)

    start = time.perf_counter()
    try:
        async with httpx.AsyncClient(timeout=6.0, follow_redirects=True) as client:
            response = await client.get(url)
        latency = round((time.perf_counter() - start) * 1000, 2)
        return AuditResult(
            name=name,
            url=url,
            is_up=response.status_code < 400,
            status_code=response.status_code,
            latency_ms=latency,
            ssl_valid=ssl_valid,
            ssl_days_remaining=ssl_days,
            ssl_issuer=ssl_issuer,
        )
    except Exception as exc:
        latency = round((time.perf_counter() - start) * 1000, 2)
        return AuditResult(
            name=name,
            url=url,
            is_up=False,
            status_code=None,
            latency_ms=latency,
            ssl_valid=ssl_valid,
            ssl_days_remaining=ssl_days,
            ssl_issuer=ssl_issuer,
            error=str(exc),
        )
