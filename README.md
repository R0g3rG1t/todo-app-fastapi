# Gestor de tareas (To-Do)

Aplicación completa de tareas con:
- **Backend:** API REST en Python con FastAPI. Las tareas se guardan en SQLite.
- **Frontend:** panel web en HTML, CSS y JavaScript puro, servido por el propio FastAPI.

## Requisitos
- Python 3.10 o superior
- Node.js 18 o superior (solo para ejecutar los tests del frontend)

## Instalación
```bash
cd backend
python3 -m venv venv
venv/bin/pip install -r requirements.txt
```

## Ejecutar la aplicación
```bash
cd backend
venv/bin/uvicorn app.main:app --reload
```
- Panel: http://localhost:8000
- Documentación interactiva de la API (Swagger): http://localhost:8000/docs

Los datos se guardan en `backend/todos.db`, que se crea automáticamente. Para usar otro archivo, define la variable de entorno `TODOS_DB=/ruta/a/otra.db`.

## Tests
```bash
# Backend (pytest): usa una base de datos temporal por test
cd backend && venv/bin/pytest -v

# Frontend (Node test runner): funciones puras de logic.js
node --test frontend/tests/
```

## API

| Método | Ruta | Descripción | Respuestas |
|---|---|---|---|
| GET | `/api/todos` | Lista las tareas; filtro opcional `?status=pending` o `?status=done` | 200, 422 |
| GET | `/api/todos/{id}` | Detalle de una tarea | 200, 404 |
| POST | `/api/todos` | Crea una tarea: `{"title": "...", "description": "..."}` | 201, 422 |
| PATCH | `/api/todos/{id}` | Actualiza `title`, `description` y/o `status` | 200, 404, 422 |
| DELETE | `/api/todos/{id}` | Elimina una tarea | 204, 404 |

Una tarea tiene esta forma:
```json
{"id": 1, "title": "Estudiar", "description": "Cap. 3", "status": "pending", "created_at": "2026-12-11T23:44:29Z"}
```
Reglas:
- `title` es obligatorio, no puede estar vacío y admite hasta 200 caracteres.
- `status` solo puede ser `pending` o `done`.

## Panel
- Tabla de tareas con un color por estado: ámbar para las pendientes y verde (tachadas) para las completadas.
- Formulario para crear tareas con título y descripción.
- Acciones en cada fila:
  - **Completar**, en las pendientes.
  - **Reabrir**, en las completadas.
  - **Editar**, que permite cambiar título y descripción directamente en la fila. Enter guarda y Esc cancela.
  - **Eliminar**, que pide confirmación.
- Resumen con el total, las pendientes y las completadas.
- Mensajes de error visibles y tema claro/oscuro automático.

## Estructura
```
backend/
  app/        main.py · database.py · models.py · routes.py
  tests/      conftest.py · test_todos.py
frontend/
  index.html · styles.css · app.js (DOM + fetch) · logic.js (funciones puras)
  tests/logic.test.js
```
