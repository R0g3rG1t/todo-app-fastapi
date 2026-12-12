"""Acceso a la base de datos SQLite."""
import os
import sqlite3
from pathlib import Path

DEFAULT_DB = Path(__file__).resolve().parent.parent / "todos.db"


def get_db_path() -> str:
    """Ruta de la BD; se puede sobrescribir con la variable de entorno TODOS_DB."""
    return os.environ.get("TODOS_DB", str(DEFAULT_DB))


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(get_db_path())
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS todos (
                id          INTEGER PRIMARY KEY AUTOINCREMENT,
                title       TEXT    NOT NULL,
                description TEXT,
                status      TEXT    NOT NULL DEFAULT 'pending'
                            CHECK (status IN ('pending', 'done')),
                created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
            )
            """
        )
    conn.close()


def get_db():
    """Dependencia de FastAPI: abre una conexión por petición y la cierra al final."""
    conn = get_connection()
    try:
        yield conn
    finally:
        conn.close()
