import pytest
from fastapi.testclient import TestClient


@pytest.fixture
def client(tmp_path, monkeypatch):
    """Cliente de pruebas con una base de datos SQLite temporal y aislada por test."""
    monkeypatch.setenv("TODOS_DB", str(tmp_path / "test.db"))
    from app.main import app

    with TestClient(app) as c:  # el context manager ejecuta el lifespan (init_db)
        yield c
