// node --test .github/scripts/watch-proposals.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { CONTRACTS, findUnannounced } from "./watch-proposals.mjs";

const STRANGER = "GCM6SOL5MPXNUAJPCSWNUHPXBQTNC437QSVZ6EJYDYJJSHIESUZTLAJI";

/** Both contracts exactly as announced, with every `next` change proposed. */
function calm() {
  const state = {};
  for (const [name, { expected }] of Object.entries(CONTRACTS)) {
    state[name] = { installed: {}, proposed: {} };
    for (const [type, { now, next }] of Object.entries(expected)) {
      state[name].installed[type] = now[0];
      state[name].proposed[type] = next[0] ? { value: next[0], from: 1797459543 } : null;
    }
  }
  return state;
}

test("announced changes raise no alert", () => {
  assert.deepEqual(findUnannounced(calm()), []);
});

test("announced changes still raise no alert once applied", () => {
  const state = calm();
  for (const [name, { expected }] of Object.entries(CONTRACTS)) {
    for (const [type, { next }] of Object.entries(expected)) {
      if (next[0]) state[name].installed[type] = next[0];
      state[name].proposed[type] = null;
    }
  }
  assert.deepEqual(findUnannounced(state), []);
});

test("an unannounced admin proposed on the seal contract raises an alert", () => {
  const state = calm();
  state.sellos.proposed.admin = { value: STRANGER, from: 1797459543 };
  const lines = findUnannounced(state);
  assert.equal(lines.length, 1);
  assert.match(lines[0], /sellos · admin · proposed.*GCM6SOL5.*2026-12-16 22:19:03 UTC/);
});

test("a change applied with no wait between two runs raises an alert", () => {
  const state = calm();
  state.umbral.installed.treasury = STRANGER;
  assert.match(findUnannounced(state).join("\n"), /umbral · treasury · already applied/);
});

test("proposing an old version again raises an alert", () => {
  const state = calm();
  state.umbral.proposed.code = { value: CONTRACTS.umbral.expected.code.now[0], from: 1797459543 };
  assert.match(findUnannounced(state).join("\n"), /umbral · code · proposed/);
});
