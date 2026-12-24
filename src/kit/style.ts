import { continueRender, delayRender, staticFile } from "remotion";

/**
 * PLACEHOLDER palette. This is NOT the final look of the show.
 * Replace these values with your own series palette once the art style is decided.
 * The keys below are the ones the engine itself uses, so keep the names and change the colours.
 */
export const C = {
  ink: "#1b1b2f", // outline colour for every character and prop
  skin: "#ffe0c2", // default head colour
  hair: "#3b2a1f", // default hair colour
  alertRed: "#ff4d5e", // accent used by cards (label text, tab)
  capYellow: "#ffd23f", // highlighted caption words
  paper: "#fff6e0", // card background
  oliveDark: "#4f6d3a", // helmet accessory
  sky: "#6ec6ff", // test background
  ground: "#58b368", // test ground
  groundDark: "#3f8f4f",
} as const;

/** Fonts live in public/fonts, so a render needs no internet. */
const load = (family: string, file: string, weight: string) => {
  if (typeof document === "undefined") return family;
  const wait = delayRender(`font ${file}`);
  const f = new FontFace(family, `url(${staticFile(`fonts/${file}.woff2`)}) format("woff2")`, { weight });
  f.load().then(() => { (document.fonts as unknown as { add(x: FontFace): void }).add(f); continueRender(wait); }, (e) => { throw e; });
  return family;
};
["500", "700", "800"].forEach((w) => load("JetBrains Mono", `jetbrains-mono-latin-${w}-normal`, w));
export const FONT = {
  caption: load("Montserrat", "montserrat-latin-900-normal", "900"),
  title: load("Anton", "anton-latin-400-normal", "400"),
  mono: "JetBrains Mono",
  hand: load("Permanent Marker", "permanent-marker-latin-400-normal", "400"),
};
