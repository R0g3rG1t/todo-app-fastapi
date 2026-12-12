def create(client, title="Task", description=None):
    body = {"title": title}
    if description is not None:
        body["description"] = description
    r = client.post("/api/todos", json=body)
    assert r.status_code == 201, r.text
    return r.json()


# ---------- POST ----------

def test_create_with_description(client):
    todo = create(client, "Buy bread", "Whole wheat")
    assert todo["id"] > 0
    assert todo["title"] == "Buy bread"
    assert todo["description"] == "Whole wheat"
    assert todo["status"] == "pending"
    assert todo["created_at"]


def test_create_without_description(client):
    todo = create(client, "Title only")
    assert todo["description"] is None


def test_create_trims_title(client):
    assert create(client, "  Hello  ")["title"] == "Hello"


def test_create_missing_title(client):
    assert client.post("/api/todos", json={"description": "x"}).status_code == 422


def test_create_empty_title(client):
    assert client.post("/api/todos", json={"title": "   "}).status_code == 422


def test_create_title_too_long(client):
    assert client.post("/api/todos", json={"title": "a" * 201}).status_code == 422


# ---------- GET list ----------

def test_list_empty(client):
    r = client.get("/api/todos")
    assert r.status_code == 200
    assert r.json() == []


def test_list_and_filter(client):
    a = create(client, "A")
    b = create(client, "B")
    client.patch(f"/api/todos/{b['id']}", json={"status": "done"})

    all_ = client.get("/api/todos").json()
    assert [t["id"] for t in all_] == [a["id"], b["id"]]

    pending = client.get("/api/todos", params={"status": "pending"}).json()
    assert [t["id"] for t in pending] == [a["id"]]

    done = client.get("/api/todos", params={"status": "done"}).json()
    assert [t["id"] for t in done] == [b["id"]]


def test_list_invalid_filter(client):
    assert client.get("/api/todos", params={"status": "foo"}).status_code == 422


# ---------- GET detail ----------

def test_get_detail(client):
    todo = create(client, "Detail", "desc")
    r = client.get(f"/api/todos/{todo['id']}")
    assert r.status_code == 200
    assert r.json() == todo


def test_get_not_found(client):
    r = client.get("/api/todos/999")
    assert r.status_code == 404
    assert r.json()["detail"] == "Task not found"


# ---------- PATCH ----------

def test_patch_title(client):
    todo = create(client, "Old", "d")
    r = client.patch(f"/api/todos/{todo['id']}", json={"title": "New"})
    assert r.status_code == 200
    assert r.json()["title"] == "New"
    assert r.json()["description"] == "d"


def test_patch_description(client):
    todo = create(client, "T", "old")
    r = client.patch(f"/api/todos/{todo['id']}", json={"description": "new"})
    assert r.json()["description"] == "new"
    assert r.json()["title"] == "T"


def test_patch_status(client):
    todo = create(client)
    r = client.patch(f"/api/todos/{todo['id']}", json={"status": "done"})
    assert r.json()["status"] == "done"


def test_patch_multiple_fields(client):
    todo = create(client)
    r = client.patch(
        f"/api/todos/{todo['id']}",
        json={"title": "X", "description": "Y", "status": "done"},
    )
    body = r.json()
    assert (body["title"], body["description"], body["status"]) == ("X", "Y", "done")


def test_reopen(client):
    todo = create(client)
    client.patch(f"/api/todos/{todo['id']}", json={"status": "done"})
    r = client.patch(f"/api/todos/{todo['id']}", json={"status": "pending"})
    assert r.status_code == 200
    assert r.json()["status"] == "pending"
    assert client.get(f"/api/todos/{todo['id']}").json()["status"] == "pending"


def test_patch_empty_body_is_noop(client):
    todo = create(client, "Same")
    r = client.patch(f"/api/todos/{todo['id']}", json={})
    assert r.status_code == 200
    assert r.json() == todo


def test_patch_invalid_status(client):
    todo = create(client)
    assert client.patch(f"/api/todos/{todo['id']}", json={"status": "foo"}).status_code == 422


def test_patch_empty_title(client):
    todo = create(client)
    assert client.patch(f"/api/todos/{todo['id']}", json={"title": " "}).status_code == 422


def test_patch_null_title(client):
    todo = create(client)
    assert client.patch(f"/api/todos/{todo['id']}", json={"title": None}).status_code == 422


def test_patch_not_found(client):
    assert client.patch("/api/todos/999", json={"title": "x"}).status_code == 404


# ---------- DELETE ----------

def test_delete(client):
    todo = create(client)
    r = client.delete(f"/api/todos/{todo['id']}")
    assert r.status_code == 204
    assert client.get(f"/api/todos/{todo['id']}").status_code == 404
    assert client.get("/api/todos").json() == []


def test_delete_not_found(client):
    assert client.delete("/api/todos/999").status_code == 404


# ---------- Persistence ----------

def test_data_persists_across_clients(tmp_path, monkeypatch):
    from fastapi.testclient import TestClient
    from app.main import app

    monkeypatch.setenv("TODOS_DB", str(tmp_path / "persist.db"))
    with TestClient(app) as c1:
        create(c1, "Persistent")
    with TestClient(app) as c2:
        assert [t["title"] for t in c2.get("/api/todos").json()] == ["Persistent"]


# ---------- Frontend served by FastAPI ----------

def test_serves_frontend(client):
    r = client.get("/")
    assert r.status_code == 200
    assert "Task Dashboard" in r.text
    assert client.get("/logic.js").status_code == 200
    assert client.get("/app.js").status_code == 200
