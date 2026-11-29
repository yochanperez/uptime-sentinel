from pydantic import BaseModel, HttpUrl
from typing import Optional

class TargetCreate(BaseModel):
    name: str
    url: HttpUrl

class AuditResult(BaseModel):
    name: str
    url: str
    is_up: bool
    status_code: Optional[int]
    latency_ms: float
    ssl_valid: bool
    ssl_days_remaining: Optional[int]
    ssl_issuer: Optional[str]
    error: Optional[str] = None
