"""Endpoints REST de /api/todos."""
import sqlite3
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Response, status as http_status

from .database import get_db
from .models import Status, Todo, TodoCreate, TodoUpdate

router = APIRouter(prefix="/todos", tags=["todos"])


def _fetch_or_404(conn: sqlite3.Connection, todo_id: int) -> Todo:
    row = conn.execute("SELECT * FROM todos WHERE id = ?", (todo_id,)).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Tarea no encontrada")
    return Todo(**dict(row))


@router.get("", response_model=List[Todo])
def list_todos(status: Optional[Status] = None, conn: sqlite3.Connection = Depends(get_db)):
    if status is None:
        rows = conn.execute("SELECT * FROM todos ORDER BY id").fetchall()
    else:
        rows = conn.execute(
            "SELECT * FROM todos WHERE status = ? ORDER BY id", (status.value,)
        ).fetchall()
    return [Todo(**dict(r)) for r in rows]


@router.get("/{todo_id}", response_model=Todo)
def get_todo(todo_id: int, conn: sqlite3.Connection = Depends(get_db)):
    return _fetch_or_404(conn, todo_id)


@router.post("", response_model=Todo, status_code=http_status.HTTP_201_CREATED)
def create_todo(payload: TodoCreate, conn: sqlite3.Connection = Depends(get_db)):
    cur = conn.execute(
        "INSERT INTO todos (title, description) VALUES (?, ?)",
        (payload.title, payload.description),
    )
    conn.commit()
    return _fetch_or_404(conn, cur.lastrowid)


@router.patch("/{todo_id}", response_model=Todo)
def update_todo(todo_id: int, payload: TodoUpdate, conn: sqlite3.Connection = Depends(get_db)):
    _fetch_or_404(conn, todo_id)
    changes = payload.model_dump(exclude_unset=True)
    if "title" in changes and changes["title"] is None:
        raise HTTPException(status_code=422, detail="El título no puede ser nulo")
    if "status" in changes and changes["status"] is None:
        raise HTTPException(status_code=422, detail="El estado no puede ser nulo")
    if changes:
        if "status" in changes:
            changes["status"] = changes["status"].value
        assignments = ", ".join(f"{col} = ?" for col in changes)  # columnas validadas por el esquema
        conn.execute(
            f"UPDATE todos SET {assignments} WHERE id = ?", (*changes.values(), todo_id)
        )
        conn.commit()
    return _fetch_or_404(conn, todo_id)


@router.delete("/{todo_id}", status_code=http_status.HTTP_204_NO_CONTENT)
def delete_todo(todo_id: int, conn: sqlite3.Connection = Depends(get_db)):
    _fetch_or_404(conn, todo_id)
    conn.execute("DELETE FROM todos WHERE id = ?", (todo_id,))
    conn.commit()
    return Response(status_code=http_status.HTTP_204_NO_CONTENT)
