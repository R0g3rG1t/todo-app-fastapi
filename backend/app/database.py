"""SQLite database access."""
import os
import sqlite3
from pathlib import Path

DEFAULT_DB = Path(__file__).resolve().parent.parent / "todos.db"


def get_db_path() -> str:
    """Database path; can be overridden with the TODOS_DB environment variable."""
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
    """FastAPI dependency: opens one connection per request and closes it afterwards."""
    conn = get_connection()
    try:
        yield conn
    finally:
        conn.close()
