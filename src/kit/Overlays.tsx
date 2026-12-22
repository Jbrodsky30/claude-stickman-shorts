import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "./style";

const S = 1.5; // values designed at 720 wide → 1080 wide

export interface CapLine {
  start: number; // absolute frame the line's audio starts
  end: number; // last frame captions may stay up
  words: Caption[];
  yellow: string[]; // keywords (uppercase, no punctuation)
  color?: string; // the other words, white unless set
}

const clean = (w: string) => w.trim().toUpperCase().replace(/[^A-Z0-9'-]/g, "");

export interface CapWord { text: string; at: number }

/**
 * Caption pages: up to 4 words, breaking on punctuation, and never a single word on its own page when the line
 * has a neighbour to share with. A whole page shows at once, so nothing flashes by.
 */
export const captionPages = (words: CapWord[], maxChars = 18): CapWord[][] => {
  const len = (p: CapWord[]) => p.map((c) => c.text).join(" ").length;
  const pages: CapWord[][] = [];
  let cur: CapWord[] = [];
  for (const w of words) {
    if (cur.length >= 2 && len([...cur, w]) > maxChars) {
      pages.push(cur);
      cur = [];
    }
    cur.push(w);
    if ((/[.,?!:]$/.test(w.text) && cur.length >= 2) || cur.length >= 4) {
      pages.push(cur);
      cur = [];
    }
  }
  if (cur.length) pages.push(cur);
  for (let i = 1; i < pages.length; i++) {
    if (pages[i].length > 1) continue;
    const before = pages[i - 1];
    if (before.length >= 3 && !/[.?!]$/.test(before[before.length - 1].text)) pages[i].unshift(before.pop()!);
    else pages.splice(i - 1, 2, [...before, ...pages[i]]), i--;
  }
  return pages;
};

/** Captions. Give `box` (px) to pin them to a safe area, else they sit at 74 or 86 percent like before. */
export const Captions: React.FC<{ lines: CapLine[]; lowFrom?: number; size?: number; box?: { top: number; height: number; side: number }; maxChars?: number }> = ({ lines, lowFrom = Infinity, size = 1, box, maxChars }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const line = lines.find((l) => frame >= l.start && frame < l.end);
  if (!line) return null;
  const top = frame >= lowFrom ? 86 : 74;
  const words = line.words.map((w) => ({ text: w.text.trim(), at: line.start + Math.round((w.startMs / 1000) * fps) })).filter((w) => w.text);
  const page = [...captionPages(words, maxChars)].reverse().find((p) => frame >= p[0].at);
  if (!page) return null;
  const pop = interpolate(frame - page[0].at, [0, 4], [0.9, 1], { extrapolateRight: "clamp" });
  const place: React.CSSProperties = box
    ? { top: box.top, height: box.height, left: box.side, right: box.side, display: "flex", alignItems: "center", justifyContent: "center" }
    : { top: `${top}%`, width: "100%", padding: "0 40px" };
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute", ...place, textAlign: "center", fontFamily: FONT.caption, fontWeight: 900,
          fontSize: 35 * S * size, letterSpacing: 0.5, color: "white", WebkitTextStroke: `${3.4 * S * size}px #000`, paintOrder: "stroke fill",
          textShadow: "0 4px 10px rgba(0,0,0,0.6)", lineHeight: 1.12,
        }}
      >
        <div style={{ transform: `scale(${pop})`, textWrap: "balance" }}>
          {page.map((w, i) => (
            <span key={i} style={{ display: "inline-block", margin: "0 0.16em", color: line.yellow.includes(clean(w.text)) ? C.capYellow : line.color ?? "white" }}>
              {w.text.toUpperCase()}
            </span>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Taped paper rule note. Slams in at `at` (frame within sequence), parks top-left. */
export const RuleCard: React.FC<{ label: string; text: string[]; at?: number; big?: boolean }> = ({ label, text, at = 0, big = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const s = spring({ frame: frame - at, fps, config: { stiffness: 320, damping: 16 } });
  const scale = interpolate(s, [0, 1], [1.5, 1]);
  const park = big ? interpolate(frame - at, [40, 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) }) : 1;
  const size = interpolate(park, [0, 1], [1, 0.62]);
  const x = interpolate(park, [0, 1], [150, 40]);
  const y = interpolate(park, [0, 1], [330, 300]);
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, transformOrigin: "top left", transform: `scale(${scale * size}) rotate(-4deg)`,
        background: C.paper, border: `5px solid ${C.ink}`, boxShadow: "10px 12px 0 rgba(0,0,0,0.45)", padding: "22px 34px 26px", opacity: Math.min(1, s * 2),
      }}
    >
      <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 20, letterSpacing: 4, color: C.alertRed }}>{label}</div>
      {text.map((t) => (
        <div key={t} style={{ fontFamily: FONT.title, fontSize: 104, lineHeight: 0.98, color: C.ink }}>{t}</div>
      ))}
      <div style={{ position: "absolute", left: -30, top: 40, width: 18, height: 18, background: C.alertRed }} />
    </div>
  );
};

/** Slow push-in camera (+ optional decaying shake). `origin` in % of frame. */
export const Cam: React.FC<{ dur: number; from?: number; to?: number; origin?: string; pan?: [number, number]; shake?: number; children: React.ReactNode }> = ({
  dur, from = 1, to = 1.06, origin = "50% 50%", pan = [0, 0], shake = 0, children,
}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, dur], [0, 1], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
  const sc = from + (to - from) * t;
  const sx = shake ? (random(`sx${frame}`) - 0.5) * shake * Math.exp(-frame / 20) : 0;
  const sy = shake ? (random(`sy${frame}`) - 0.5) * shake * Math.exp(-frame / 20) : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${pan[0] * t + sx}px,${pan[1] * t + sy}px) scale(${sc})`, transformOrigin: origin }}>{children}</AbsoluteFill>
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.75 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 62% at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,${strength}) 100%)`, pointerEvents: "none" }} />
);

/** Blurred, darkened background for close-ups (depth of field). */
export const Blurred: React.FC<{ px?: number; dim?: number; children: React.ReactNode }> = ({ px = 14, dim = 0.55, children }) => (
  <AbsoluteFill style={{ filter: `blur(${px}px) brightness(${dim})`, transform: "scale(1.08)" }}>{children}</AbsoluteFill>
);

