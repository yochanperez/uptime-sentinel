import asyncio
import json
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from .inspector import audit_endpoint
from .schemas import AuditResult, TargetCreate

app = FastAPI(title="Uptime Sentinel API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA_FILE = Path(__file__).resolve().parent.parent / "targets.json"

DEFAULT_TARGETS = [
    {"name": "PixelStore Prod", "url": "https://pixeltech.uaeftt-ute.site"},
    {"name": "Yözen Spa Prod", "url": "https://yozens.shop"},
    {"name": "Dev Arcade PWA", "url": "https://dev-arcade-eight.vercel.app"},
]

def load_targets() -> list[dict]:
    if not DATA_FILE.exists():
        DATA_FILE.write_text(json.dumps(DEFAULT_TARGETS, indent=2), encoding="utf-8")
    return json.loads(DATA_FILE.read_text(encoding="utf-8"))

def save_targets(targets: list[dict]) -> None:
    DATA_FILE.write_text(json.dumps(targets, indent=2), encoding="utf-8")

@app.get("/api/health")
def health():
    return {"status": "ok"}

@app.get("/api/audit", response_model=list[AuditResult])
async def run_all_audits():
    targets = load_targets()
    tasks = [audit_endpoint(t["name"], t["url"]) for t in targets]
    return await asyncio.gather(*tasks)

@app.post("/api/targets", status_code=201)
def add_target(payload: TargetCreate):
    targets = load_targets()
    url_str = str(payload.url).rstrip("/")
    if any(t["url"].rstrip("/") == url_str for t in targets):
        raise HTTPException(status_code=409, detail="La URL ya está registrada")
    targets.append({"name": payload.name.strip(), "url": url_str})
    save_targets(targets)
    return {"message": "Objetivo agregado", "total": len(targets)}

@app.delete("/api/targets")
def remove_target(url: str):
    targets = load_targets()
    filtered = [t for t in targets if t["url"].rstrip("/") != url.rstrip("/")]
    if len(filtered) == len(targets):
        raise HTTPException(status_code=404, detail="URL no encontrada")
    save_targets(filtered)
    return {"message": "Objetivo eliminado", "total": len(filtered)}
