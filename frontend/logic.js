/* Funciones puras del panel: sin DOM ni red, para poder testearlas con Node. */
(function (root) {
  "use strict";

  const MAX_TITLE = 200;

  function countByStatus(todos) {
    const counts = { total: 0, pending: 0, done: 0 };
    for (const t of todos || []) {
      counts.total += 1;
      if (t.status === "done") counts.done += 1;
      else if (t.status === "pending") counts.pending += 1;
    }
    return counts;
  }

  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /** Devuelve null si el título es válido, o un mensaje de error. */
  function validateTitle(title) {
    const clean = (title || "").trim();
    if (!clean) return "El título es obligatorio.";
    if (clean.length > MAX_TITLE) return `El título no puede superar ${MAX_TITLE} caracteres.`;
    return null;
  }

  function statusClass(status) {
    return status === "done" ? "status-done" : "status-pending";
  }

  function statusLabel(status) {
    return status === "done" ? "Completada" : "Pendiente";
  }

  /** Acciones disponibles para una tarea según su estado. */
  function actionsFor(todo) {
    const toggle = todo.status === "done" ? "reopen" : "complete";
    return [toggle, "edit", "delete"];
  }

  /**
   * Construye el cuerpo del PATCH con solo los campos que cambiaron.
   * Recorta espacios; una descripción vacía se guarda como null.
   */
  function buildUpdatePayload(original, edited) {
    const payload = {};
    const title = (edited.title || "").trim();
    const description = (edited.description || "").trim() || null;
    if (title !== original.title) payload.title = title;
    if (description !== (original.description || null)) payload.description = description;
    return payload;
  }

  const api = {
    MAX_TITLE,
    countByStatus,
    escapeHtml,
    validateTitle,
    statusClass,
    statusLabel,
    actionsFor,
    buildUpdatePayload,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.TodoLogic = api;
})(typeof self !== "undefined" ? self : this);
