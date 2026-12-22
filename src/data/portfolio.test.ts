import assert from "node:assert/strict";
import { test } from "node:test";
import { entries, evidence, skills } from "./portfolio.ts";

const all = skills.flatMap((g) => g.items);

test("every skill used in a project or role is in the skill matrix", () => {
  for (const e of evidence) for (const s of e.stack) assert.ok(all.includes(s), `${e.name}: "${s}" is missing from skills`);
});

test("skills are unique and every index entry cites a source", () => {
  assert.equal(new Set(all).size, all.length);
  for (const e of entries) assert.ok(e.text && e.source);
});
