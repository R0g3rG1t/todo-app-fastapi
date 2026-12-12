const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../logic.js");

test("countByStatus counts total, pending, and completed", () => {
  const todos = [{ status: "pending" }, { status: "done" }, { status: "pending" }];
  assert.deepEqual(L.countByStatus(todos), { total: 3, pending: 2, done: 1 });
});

test("countByStatus handles empty or null lists", () => {
  assert.deepEqual(L.countByStatus([]), { total: 0, pending: 0, done: 0 });
  assert.deepEqual(L.countByStatus(null), { total: 0, pending: 0, done: 0 });
});

test("escapeHtml neutralizes dangerous characters", () => {
  assert.equal(
    L.escapeHtml(`<script>alert("x")</script> & 'y'`),
    "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;y&#39;"
  );
});

test("escapeHtml returns an empty string for null/undefined", () => {
  assert.equal(L.escapeHtml(null), "");
  assert.equal(L.escapeHtml(undefined), "");
});

test("validateTitle accepts valid titles", () => {
  assert.equal(L.validateTitle("Buy bread"), null);
  assert.equal(L.validateTitle("  with spaces  "), null);
});

test("validateTitle rejects empty or whitespace-only titles", () => {
  assert.match(L.validateTitle(""), /required/);
  assert.match(L.validateTitle("   "), /required/);
  assert.match(L.validateTitle(undefined), /required/);
});

test("validateTitle rejects titles that are too long", () => {
  assert.equal(L.validateTitle("a".repeat(200)), null);
  assert.match(L.validateTitle("a".repeat(201)), /200/);
});

test("statusClass and statusLabel", () => {
  assert.equal(L.statusClass("pending"), "status-pending");
  assert.equal(L.statusClass("done"), "status-done");
  assert.equal(L.statusLabel("pending"), "Pending");
  assert.equal(L.statusLabel("done"), "Completed");
});

test("actionsFor: pending → complete, edit, delete", () => {
  assert.deepEqual(L.actionsFor({ status: "pending" }), ["complete", "edit", "delete"]);
});

test("actionsFor: completed → reopen, edit, delete", () => {
  assert.deepEqual(L.actionsFor({ status: "done" }), ["reopen", "edit", "delete"]);
});

test("buildUpdatePayload returns an empty object when nothing changed", () => {
  const original = { title: "A", description: "B" };
  assert.deepEqual(L.buildUpdatePayload(original, { title: " A ", description: "B " }), {});
});

test("buildUpdatePayload includes only the changed fields", () => {
  const original = { title: "A", description: "B" };
  assert.deepEqual(L.buildUpdatePayload(original, { title: "New", description: "B" }), { title: "New" });
  assert.deepEqual(L.buildUpdatePayload(original, { title: "A", description: "C" }), { description: "C" });
});

test("buildUpdatePayload sends a cleared description as null", () => {
  assert.deepEqual(L.buildUpdatePayload({ title: "A", description: "B" }, { title: "A", description: "  " }), {
    description: null,
  });
});

test("buildUpdatePayload: null original and empty edited description is not a change", () => {
  assert.deepEqual(L.buildUpdatePayload({ title: "A", description: null }, { title: "A", description: "" }), {});
});
