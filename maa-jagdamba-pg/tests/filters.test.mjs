// Search filters: location, gender, rent range, seater, AC / non-AC.
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import assert from "node:assert/strict";
import ts from "typescript";

const out = new URL("./.filters.mjs", import.meta.url);
writeFileSync(out, ts.transpileModule(readFileSync(new URL("../src/lib/utils.ts", import.meta.url), "utf8"), { compilerOptions: { module: "esnext", target: "es2022" } }).outputText);
const { filterProperties } = await import(out.href);
rmSync(out);

const room = (sharing, ac, rent) => ({ sharing, ac, rent, deposit: 0, total: 2, available: 1 });
const pg = (name, area, gender, rooms) => ({ name, area, gender, rooms, city: "", address: "", landmarks: [] });
const list = [pg("A", "North", "boys", [room(2, true, 8000), room(2, false, 5500)]), pg("B", "South", "girls", [room(1, true, 6000)]), pg("C", "North", "boys", [room(3, false, 4500)])];
const names = (f) => filterProperties(list, f).map((p) => p.name).join("");

assert.equal(names({}), "ABC");
assert.equal(names({ area: "North" }), "AC");
assert.equal(names({ gender: "girls" }), "B");
assert.equal(names({ min: "5000", max: "6000" }), "AB", "range includes both ends");
assert.equal(names({ min: "6000", max: "5000" }), "AB", "reversed range still works");
assert.equal(names({ ac: "ac" }), "AB");
assert.equal(names({ ac: "non" }), "AC");
assert.equal(names({ ac: "ac", min: "5000", max: "6000" }), "B", "A's AC room is outside the range");
assert.equal(names({ sharing: "2", ac: "non", area: "North", gender: "boys", max: "6000" }), "A");
console.log("Search filters: all checks passed");
