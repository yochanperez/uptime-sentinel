from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_endpoint():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}

def test_add_and_delete_target(tmp_path, monkeypatch):
    monkeypatch.setattr("app.main.DATA_FILE", tmp_path / "targets.json")
    create_res = client.post("/api/targets", json={"name": "GitHub", "url": "https://github.com"})
    assert create_res.status_code == 201

    dup_res = client.post("/api/targets", json={"name": "GitHub", "url": "https://github.com"})
    assert dup_res.status_code == 409

    del_res = client.delete("/api/targets", params={"url": "https://github.com"})
    assert del_res.status_code == 200
