# Uptime Sentinel — Monitor HTTP & Auditoría SSL


![Uptime Sentinel Dashboard](./docs/preview.png)
Panel de observabilidad Full-Stack construido con **Python (FastAPI)** y **React + TypeScript** para auditar en paralelo la disponibilidad HTTP, latencia de red y fecha de expiración de certificados TLS/SSL en servidores de producción.

## Características Técnicas

- **Auditoría Asíncrona Paralela:** Ejecuta comprobaciones simultáneas con `asyncio.gather` y `httpx.AsyncClient` sin bloquear el hilo principal.
- **Inspección de Certificados SSL/TLS:** Conexión directa mediante sockets (`ssl.create_default_context`) para extraer la entidad emisora y calcular los días restantes antes de la caducidad.
- **Dashboard Interactivo:** Semáforos de estado en tiempo real, barras proporcionales de latencia en milisegundos, auto-refresco cada 60 segundos y gestión dinámica de URLs.
- **Calidad y CI/CD:** Pruebas automatizadas de API con **Pytest** y validación continua en **GitHub Actions**.

## Arquitectura del Proyecto

```text
uptime-sentinel/
├── .github/workflows/ci.yml   # Pipeline CI (Pytest + TypeScript Build)
├── backend/
│   ├── app/
│   │   ├── main.py            # Endpoints REST FastAPI
│   │   ├── inspector.py       # Motor de latencia HTTP e inspección SSL
│   │   └── schemas.py         # Validación de contratos con Pydantic
│   └── tests/
│       └── test_inspector.py  # Suite de pruebas automatizadas
└── frontend/
    └── src/
        ├── components/        # Tarjetas de métricas y formulario de objetivos
        ├── services/          # Cliente HTTP tipado
        └── types/             # Interfaces TypeScript
```

## Ejecución en Local

### 1. Backend (FastAPI)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
PYTHONPATH=. pytest -v
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

Abre `http://localhost:5173` en tu navegador (la documentación interactiva Swagger de la API está disponible en `http://localhost:8000/docs`).
