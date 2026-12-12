const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../logic.js");

test("countByStatus cuenta total, pendientes y completadas", () => {
  const todos = [{ status: "pending" }, { status: "done" }, { status: "pending" }];
  assert.deepEqual(L.countByStatus(todos), { total: 3, pending: 2, done: 1 });
});

test("countByStatus con lista vacía o nula", () => {
  assert.deepEqual(L.countByStatus([]), { total: 0, pending: 0, done: 0 });
  assert.deepEqual(L.countByStatus(null), { total: 0, pending: 0, done: 0 });
});

test("escapeHtml neutraliza caracteres peligrosos", () => {
  assert.equal(
    L.escapeHtml(`<script>alert("x")</script> & 'y'`),
    "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;y&#39;"
  );
});

test("escapeHtml con null/undefined devuelve cadena vacía", () => {
  assert.equal(L.escapeHtml(null), "");
  assert.equal(L.escapeHtml(undefined), "");
});

test("validateTitle acepta títulos válidos", () => {
  assert.equal(L.validateTitle("Comprar pan"), null);
  assert.equal(L.validateTitle("  con espacios  "), null);
});

test("validateTitle rechaza vacío o solo espacios", () => {
  assert.match(L.validateTitle(""), /obligatorio/);
  assert.match(L.validateTitle("   "), /obligatorio/);
  assert.match(L.validateTitle(undefined), /obligatorio/);
});

test("validateTitle rechaza títulos demasiado largos", () => {
  assert.equal(L.validateTitle("a".repeat(200)), null);
  assert.match(L.validateTitle("a".repeat(201)), /200/);
});

test("statusClass y statusLabel", () => {
  assert.equal(L.statusClass("pending"), "status-pending");
  assert.equal(L.statusClass("done"), "status-done");
  assert.equal(L.statusLabel("pending"), "Pendiente");
  assert.equal(L.statusLabel("done"), "Completada");
});

test("actionsFor: pendiente → completar, editar, eliminar", () => {
  assert.deepEqual(L.actionsFor({ status: "pending" }), ["complete", "edit", "delete"]);
});

test("actionsFor: completada → reabrir, editar, eliminar", () => {
  assert.deepEqual(L.actionsFor({ status: "done" }), ["reopen", "edit", "delete"]);
});

test("buildUpdatePayload sin cambios devuelve objeto vacío", () => {
  const original = { title: "A", description: "B" };
  assert.deepEqual(L.buildUpdatePayload(original, { title: " A ", description: "B " }), {});
});

test("buildUpdatePayload incluye solo los campos cambiados", () => {
  const original = { title: "A", description: "B" };
  assert.deepEqual(L.buildUpdatePayload(original, { title: "Nuevo", description: "B" }), { title: "Nuevo" });
  assert.deepEqual(L.buildUpdatePayload(original, { title: "A", description: "C" }), { description: "C" });
});

test("buildUpdatePayload: descripción vaciada se envía como null", () => {
  assert.deepEqual(L.buildUpdatePayload({ title: "A", description: "B" }, { title: "A", description: "  " }), {
    description: null,
  });
});

test("buildUpdatePayload: descripción null original y vacía editada no cambia", () => {
  assert.deepEqual(L.buildUpdatePayload({ title: "A", description: null }, { title: "A", description: "" }), {});
});
