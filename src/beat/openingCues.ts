import type { ShotDef } from "./time";
/** Every cut and every sound of the opening, pinned to words. Picture (Opening.tsx) and sound (scripts/beat/sound.py) both read this. */
export const OPENING: ShotDef[] = [
  { id: "fall", say: "In this world, everyone gets a power.", cues: [["", 0, "wind", -9], ["", 0.02, "whoosh", -4], ["everyone", 0, "power", -5]] },
  { id: "hand", say: "Except me.", cues: [["except", -0.05, "whoosh_s", -8], ["me", 0.02, "fizzle", -3]] },
  { id: "tag", say: "So they made me a janitor,", cues: [["", 0, "wind", -12], ["janitor", 0, "flap", -2]] },
  { id: "drop", say: "and right now I'm falling three hundred feet", cues: [["falling", -0.05, "whoosh", -5]] },
  { id: "maw", say: "into a monster's mouth.", hold: 0.35, cues: [["monster's", -0.1, "rumble", -4], ["mouth", 0, "roar", 0], ["mouth", 0, "boom", 0]] },
  { id: "scream", say: "The girl screaming my name is June.", cues: [["", 0, "wind", -14], ["june", 0, "pluck", -6]] },
  { id: "lunch", say: "She's my best friend, and in four minutes,", cues: [["", 0, "chime", -8], ["friend", 0, "bite", -8]] },
  { id: "blank", say: "she won't know who I am.", hold: 0.35, cues: [["who", 0, "drain", -2]] },
  { id: "stone", say: "When you turn sixteen, you put your hand on the stone.", cues: [["sixteen", 0, "step", -9], ["stone", 0, "power", -4]] },
  { id: "sword", say: "Captain Kane got a sword as", cues: [["sword", 0, "blade", 0], ["sword", 0, "boom", -5]] },
  { id: "door", say: "big as a door.", cues: [["", 0, "step", -8], ["door", 0.02, "clonk", 0]] },
  { id: "shield", say: "June got a shield.", hold: 0.25, cues: [["shield", 0, "shield", -1], ["shield", 0.16, "thud", -5]] },
  { id: "off", say: "I put my hand on it, and the stone turned off.", hold: 0.45, cues: [["hand", 0.1, "hum_up", -7], ["off", 0, "powerdown", 0]] },
  { id: "mop", say: "So they gave me a mop.", cues: [["", 0, "clack", -3], ["mop", 0, "mop", 0]] },
  { id: "slime", say: "For three years, I've mopped up after Kane's team.", hold: 0.2, cues: [["mopped", -0.05, "squish", -5], ["team", 0, "camera", -3]] },
  { id: "boots", say: "They wipe their boots on my shirt while I'm in it.", cues: [["wipe", 0, "wipe", -3], ["boots", 0.1, "wipe", -4], ["shirt", 0, "wipe", -3]] },
  { id: "coat", say: "They call me Janitor.", cues: [["janitor", 0, "cloth", 0]] },
  { id: "grin", say: "Only June uses my name.", cues: [["june", -0.05, "whoosh_s", -8], ["name", 0, "chime", -7]] },
  { id: "eye", say: "Then the monster they'd just killed opened one eye,", hold: 0.55, cues: [["killed", -0.1, "camera", -6], ["eye", 0, "eye", 0], ["eye", 0, "boom", -4]] },
  { id: "run", say: "and the only door started closing. Everybody ran.", cues: [["door", 0, "grind", -7], ["everybody", 0, "stampede", -9]] },
  { id: "collar", say: "Kane stopped and grabbed my collar.", hold: 0.2, cues: [["stopped", 0, "skid", -9], ["grabbed", 0, "grab", 0]] },
  { id: "sorry", say: "Sorry. We need to make it out of here alive.", cues: [["", 0, "lowpad", -10]] },
  { id: "letgo", say: "No one will miss the janitor.", cues: [["janitor", 0.32, "release", 0], ["janitor", 0.38, "whoosh", -2]] },
];
export const TAIL = 1.15;
