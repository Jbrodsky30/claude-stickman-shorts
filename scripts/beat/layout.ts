// node --experimental-strip-types layout.ts words.json > shots.json   : the cut and sound times, from the same code as the picture
import { readFileSync } from "node:fs";
import { layoutShots } from "../../src/beat/time.ts";
import { OPENING, TAIL } from "../../src/beat/openingCues.ts";
console.log(JSON.stringify(layoutShots(OPENING, JSON.parse(readFileSync(process.argv[2], "utf8")), TAIL)));
