/* Lógica de interfaz: DOM + llamadas a la API. */
(function () {
  "use strict";

  const L = window.TodoLogic;
  const API = "/api/todos";

  let todos = [];
  let editingId = null;

  const $ = (sel) => document.querySelector(sel);
  const body = $("#todo-body");
  const emptyMsg = $("#empty");
  const errorBox = $("#error");
  const form = $("#create-form");

  // ---------- API ----------

  async function request(url, options = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    if (!res.ok) {
      let detail = `Error ${res.status}`;
      try {
        const data = await res.json();
        if (typeof data.detail === "string") detail = data.detail;
        else if (Array.isArray(data.detail)) detail = data.detail.map((d) => d.msg).join("; ");
      } catch (_) { /* respuesta sin JSON */ }
      throw new Error(detail);
    }
    return res.status === 204 ? null : res.json();
  }

  const api = {
    list: () => request(API),
    create: (data) => request(API, { method: "POST", body: JSON.stringify(data) }),
    update: (id, data) => request(`${API}/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    remove: (id) => request(`${API}/${id}`, { method: "DELETE" }),
  };

  // ---------- Mensajes ----------

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
  }

  function clearError() {
    errorBox.hidden = true;
    errorBox.textContent = "";
  }

  // ---------- Render ----------

  const ACTION_BUTTONS = {
    complete: '<button class="btn btn-complete" data-action="complete">Completar</button>',
    reopen: '<button class="btn btn-reopen" data-action="reopen">Reabrir</button>',
    edit: '<button class="btn" data-action="edit">Editar</button>',
    delete: '<button class="btn btn-delete" data-action="delete">Eliminar</button>',
  };

  function viewRow(todo) {
    const cls = L.statusClass(todo.status);
    const buttons = L.actionsFor(todo).map((a) => ACTION_BUTTONS[a]).join("");
    return `
      <tr class="${cls}" data-id="${todo.id}">
        <td><span class="badge ${cls}">${L.statusLabel(todo.status)}</span></td>
        <td class="todo-title">${L.escapeHtml(todo.title)}</td>
        <td class="todo-desc">${L.escapeHtml(todo.description) || "—"}</td>
        <td><div class="actions">${buttons}</div></td>
      </tr>`;
  }

  function editRow(todo) {
    const cls = L.statusClass(todo.status);
    return `
      <tr class="${cls} editing" data-id="${todo.id}">
        <td><span class="badge ${cls}">${L.statusLabel(todo.status)}</span></td>
        <td>
          <input type="text" class="edit-input" name="edit-title" maxlength="${L.MAX_TITLE}"
                 aria-label="Título" value="${L.escapeHtml(todo.title)}">
          <p class="edit-error" hidden></p>
        </td>
        <td>
          <textarea class="edit-input" name="edit-description" rows="2" maxlength="2000"
                    aria-label="Descripción">${L.escapeHtml(todo.description)}</textarea>
        </td>
        <td><div class="actions">
          <button class="btn btn-primary" data-action="save">Guardar</button>
          <button class="btn" data-action="cancel">Cancelar</button>
        </div></td>
      </tr>`;
  }

  function render() {
    const counts = L.countByStatus(todos);
    $("#count-total").textContent = counts.total;
    $("#count-pending").textContent = counts.pending;
    $("#count-done").textContent = counts.done;

    body.innerHTML = todos.map((t) => (t.id === editingId ? editRow(t) : viewRow(t))).join("");
    emptyMsg.hidden = todos.length > 0;

    if (editingId !== null) {
      const input = body.querySelector('input[name="edit-title"]');
      if (input) { input.focus(); input.select(); }
    }
  }

  async function refresh() {
    try {
      todos = await api.list();
      clearError();
    } catch (err) {
      showError(`No se pudieron cargar las tareas: ${err.message}`);
    }
    render();
  }

  // ---------- Acciones ----------

  async function run(button, action) {
    button.disabled = true;
    try {
      await action();
      clearError();
      await refresh();
    } catch (err) {
      showError(err.message);
      button.disabled = false;
    }
  }

  async function saveEdit(row, todo, button) {
    const edited = {
      title: row.querySelector('[name="edit-title"]').value,
      description: row.querySelector('[name="edit-description"]').value,
    };
    const error = L.validateTitle(edited.title);
    const errorEl = row.querySelector(".edit-error");
    if (error) {
      errorEl.textContent = error;
      errorEl.hidden = false;
      return;
    }
    const payload = L.buildUpdatePayload(todo, edited);
    if (Object.keys(payload).length === 0) {
      editingId = null;
      render();
      return;
    }
    await run(button, async () => {
      await api.update(todo.id, payload);
      editingId = null;
    });
  }

  body.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const row = button.closest("tr");
    const id = Number(row.dataset.id);
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;

    switch (button.dataset.action) {
      case "complete":
        return run(button, () => api.update(id, { status: "done" }));
      case "reopen":
        return run(button, () => api.update(id, { status: "pending" }));
      case "edit":
        editingId = id;
        return render();
      case "cancel":
        editingId = null;
        return render();
      case "save":
        return saveEdit(row, todo, button);
      case "delete":
        if (confirm(`¿Eliminar la tarea "${todo.title}"?`)) {
          return run(button, () => api.remove(id));
        }
    }
  });

  // Enter guarda y Escape cancela durante la edición.
  body.addEventListener("keydown", (event) => {
    const row = event.target.closest("tr.editing");
    if (!row) return;
    if (event.key === "Escape") {
      editingId = null;
      render();
    } else if (event.key === "Enter" && event.target.name === "edit-title") {
      event.preventDefault();
      row.querySelector('[data-action="save"]').click();
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const title = form.elements.title.value;
    const description = form.elements.description.value.trim();
    const error = L.validateTitle(title);
    if (error) {
      showError(error);
      form.elements.title.focus();
      return;
    }
    const data = { title: title.trim() };
    if (description) data.description = description;

    const button = form.querySelector('button[type="submit"]');
    await run(button, async () => {
      await api.create(data);
      form.reset();
    });
    button.disabled = false;
    form.elements.title.focus();
  });

  refresh();
})();
