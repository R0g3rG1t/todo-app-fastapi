import pytest
from fastapi.testclient import TestClient


@pytest.fixture
def client(tmp_path, monkeypatch):
    """Test client backed by a temporary SQLite database, isolated per test."""
    monkeypatch.setenv("TODOS_DB", str(tmp_path / "test.db"))
    from app.main import app

    with TestClient(app) as c:  # the context manager runs the lifespan (init_db)
        yield c
