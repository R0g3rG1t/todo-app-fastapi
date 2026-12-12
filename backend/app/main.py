"""Punto de entrada de la aplicación: API en /api y panel web en /."""
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from .database import init_db
from .routes import router

FRONTEND_DIR = Path(__file__).resolve().parent.parent.parent / "frontend"


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="To-Do API", version="1.0.0", lifespan=lifespan)
app.include_router(router, prefix="/api")

# El panel se sirve solo si existe la carpeta frontend (se crea en la Parte 2).
if FRONTEND_DIR.is_dir():
    app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")
