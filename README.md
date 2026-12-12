# To-Do Task Manager

A full-stack task management app with:
- **Backend:** a REST API built in Python with FastAPI. Tasks are stored in SQLite.
- **Frontend:** a web dashboard in plain HTML, CSS, and JavaScript, served by FastAPI itself.

## Requirements
- Python 3.10 or later
- Node.js 18 or later (only needed to run the frontend tests)

## Installation
```bash
cd backend
python3 -m venv venv
venv/bin/pip install -r requirements.txt
```

## Running the app
```bash
cd backend
venv/bin/uvicorn app.main:app --reload
```
- Dashboard: http://localhost:8000
- Interactive API docs (Swagger): http://localhost:8000/docs

Data is stored in `backend/todos.db`, which is created automatically. To use a different file, set the environment variable `TODOS_DB=/path/to/other.db`.

## Tests
```bash
# Backend (pytest): uses a temporary database for each test
cd backend && venv/bin/pytest -v

# Frontend (Node test runner): pure functions in logic.js
node --test frontend/tests/
```

## API

| Method | Path | Description | Responses |
|---|---|---|---|
| GET | `/api/todos` | Lists tasks; optional filter `?status=pending` or `?status=done` | 200, 422 |
| GET | `/api/todos/{id}` | Returns a single task | 200, 404 |
| POST | `/api/todos` | Creates a task: `{"title": "...", "description": "..."}` | 201, 422 |
| PATCH | `/api/todos/{id}` | Updates `title`, `description`, and/or `status` | 200, 404, 422 |
| DELETE | `/api/todos/{id}` | Deletes a task | 204, 404 |

A task looks like this:
```json
{"id": 1, "title": "Study", "description": "Chapter 3", "status": "pending", "created_at": "2026-12-11T23:44:29Z"}
```
Rules:
- `title` is required, cannot be empty, and accepts up to 200 characters.
- `status` can only be `pending` or `done`.

## Dashboard
- A task table with one color per status: amber for pending and green (struck through) for completed.
- A form to create tasks with a title and description.
- Actions on each row:
  - **Complete**, on pending tasks.
  - **Reopen**, on completed tasks.
  - **Edit**, which lets you change the title and description right in the row. Enter saves and Esc cancels.
  - **Delete**, which asks for confirmation.
- A summary with the total, pending, and completed counts.
- Visible error messages and automatic light/dark theme.

## Project structure
```
backend/
  app/        main.py · database.py · models.py · routes.py
  tests/      conftest.py · test_todos.py
frontend/
  index.html · styles.css · app.js (DOM + fetch) · logic.js (pure functions)
  tests/logic.test.js
```
