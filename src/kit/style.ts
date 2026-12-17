import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadMarker } from "@remotion/google-fonts/PermanentMarker";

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

export const FONT = {
  caption: loadMontserrat("normal", { weights: ["900"], subsets: ["latin"] }).fontFamily,
  title: loadAnton("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily,
  mono: loadMono("normal", { weights: ["500", "700", "800"], subsets: ["latin"] }).fontFamily,
  hand: loadMarker("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily,
};

