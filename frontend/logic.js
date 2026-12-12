/* Pure dashboard functions: no DOM or network access, so they can be tested with Node. */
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

  /** Returns null if the title is valid, or an error message otherwise. */
  function validateTitle(title) {
    const clean = (title || "").trim();
    if (!clean) return "Title is required.";
    if (clean.length > MAX_TITLE) return `Title cannot exceed ${MAX_TITLE} characters.`;
    return null;
  }

  function statusClass(status) {
    return status === "done" ? "status-done" : "status-pending";
  }

  function statusLabel(status) {
    return status === "done" ? "Completed" : "Pending";
  }

  /** Actions available for a task based on its status. */
  function actionsFor(todo) {
    const toggle = todo.status === "done" ? "reopen" : "complete";
    return [toggle, "edit", "delete"];
  }

  /**
   * Builds the PATCH body with only the fields that changed.
   * Trims whitespace; an empty description is stored as null.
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
