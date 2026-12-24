// node --experimental-strip-types layout.ts Opening words.json out_dir   : cut and sound times from the same code as the picture
import { readFileSync, writeFileSync } from "node:fs";
import { layoutShots, openHolds } from "../../src/beat/time.ts";

import { OPENING, TAIL } from "../../src/beat/openingCues.ts";
const VIDEOS = { Opening: { defs: OPENING, tail: TAIL }, Meep: { defs: MEEP, tail: MEEP_TAIL } };
import { MEEP, TAIL as MEEP_TAIL } from "../../src/beat/meepCues.ts";
const [name, file, out] = process.argv.slice(2), v = VIDEOS[name as keyof typeof VIDEOS];
if (!v) throw new Error(`no video "${name}", only ${Object.keys(VIDEOS).join(", ")}`);
const { words, cuts } = openHolds(v.defs, JSON.parse(readFileSync(file, "utf8")));
for (const [k, x] of Object.entries({ words, cuts, shots: layoutShots(v.defs, words, v.tail) })) writeFileSync(`${out}/${k}.json`, JSON.stringify(x));
