import React from "react";
import { AbsoluteFill, type CalculateMetadataFunction, useCurrentFrame } from "remotion";
import { FONT } from "../kit/style";
import { ez } from "./motion";
import { clean, layoutShots, type ShotDef, type Word, wordAt } from "./time";
import { Defs, H, W } from "./world";

/** What each picture gets: t = seconds since its cut, w("word") = when that word is said in it, len, T = whole video time, talk = how open a mouth is. */
export interface S { t: number; w: (k: string) => number; len: number; T: number; talk: number }
/** Captions: two to four words, the word being said is lit, big enough for a phone. */
const Caps: React.FC<{ words: Word[]; t: number; tint: (w: Word) => string | undefined; hot: Set<Word> }> = ({ words: said, t, tint, hot: hots }) => {
  const words = said.map((w) => Object.assign(w, { text: w.text.replace(/"/g, "") })); // no quote marks on screen; same objects, because hot holds them
  const pages: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) { cur.push(w); if (/[.,?!]$/.test(w.text) || cur.length >= 4 || cur.map((x) => x.text).join(" ").length > 17) { pages.push(cur); cur = []; } }
  if (cur.length) pages.push(cur);
  for (let i = 1; i < pages.length; i++) if (pages[i].length === 1 && !/[.,?!]$/.test(pages[i - 1][pages[i - 1].length - 1].text)) { if (pages[i - 1].length > 2) pages[i].unshift(pages[i - 1].pop()!); else { pages[i - 1].push(...pages[i]); pages.splice(i, 1); i--; } }
  const n = pages.findIndex((p, i) => t >= p[0].start - 0.03 && t < Math.min(pages[i + 1]?.[0].start - 0.03 || 1e9, p[p.length - 1].end + 0.35));
  if (n < 0) return null;
  const p = pages[n], color = tint(p[0]) ?? "#fff", pop = 0.86 + 0.14 * ez(t, p[0].start - 0.03, "pop", 0.18);
  return <div style={{ position: "absolute", left: 60, right: 60, top: 1395, height: 240, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: FONT.caption, fontWeight: 900, fontSize: 84, lineHeight: 1.08, transform: `scale(${pop})`, WebkitTextStroke: "17px #0d0716", paintOrder: "stroke fill", textShadow: "0 7px 0 #0d0716" }}>
    <div style={{ textWrap: "balance" }}>{p.map((w, i) => { const on = t >= w.start - 0.03, hot = hots.has(w); return <span key={i} style={{ display: "inline-block", margin: hot ? "0 0.22em" : "0 0.13em", color: hot && on ? "#ffd23f" : color, transform: hot ? `scale(${1 + 0.08 * (on ? Math.exp(-(t - w.start) * 7) : 0)})` : undefined }}>{w.text.toUpperCase()}</span>; })}</div>
  </div>;
};

/** hot: per shot, the words that light up. tint: caption colour for a shot spoken by somebody else. */
export interface VideoDef { defs: ShotDef[]; tail: number; scenes: Record<string, React.FC<S>>; hot: Record<string, string>; tint?: Record<string, string> }
export interface VideoProps { words: Word[]; env?: number[]; noCaps?: boolean; [k: string]: unknown }
/** A finished composition from a shot list and its scenes. Register it in Root.tsx. */
export const video = ({ defs, tail, scenes, hot, tint = {} }: VideoDef) => {
  const meta: CalculateMetadataFunction<VideoProps> = ({ props }) => { const s = layoutShots(defs, props.words, tail); return { durationInFrames: Math.round(s[s.length - 1].to * 30) }; };
  const View: React.FC<VideoProps> = ({ words, env, noCaps }) => {
    const T = useCurrentFrame() / 30, shots = layoutShots(defs, words, tail);
    const s = [...shots].reverse().find((x) => T >= x.from - 0.001) ?? shots[0], Scene = scenes[s.id];
    const w = (k: string) => { const a = wordAt(s.words, k); if (a === undefined) throw new Error(`${s.id}: no word ${k}`); return a - s.from; };
    const speaking = words.some((x) => T >= x.start && T < x.end);
    const talk = env ? env[Math.round(T * 30)] ?? 0 : speaking ? 0.3 + 0.7 * Math.abs(Math.sin(T * 17)) : 0;
    return <AbsoluteFill style={{ background: "#0d0716" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%"><Defs /><Scene t={T - s.from} w={w} len={s.to - s.from} T={T} talk={talk} /><rect width={W} height={H} fill="url(#vig)" /><rect y={1300} width={W} height={620} fill="url(#capfade)" /></svg>
      {noCaps ? null : <Caps words={words} t={T} hot={new Set(shots.flatMap((x) => x.words.filter((q) => (hot[x.id] ?? "").split(" ").includes(clean(q.text)))))} tint={(q) => tint[shots.find((x) => x.words.includes(q))?.id ?? ""]} />}
    </AbsoluteFill>;
  };
  const defaultProps: VideoProps = { words: defs.flatMap((d) => d.say.split(" ")).map((text, i) => ({ text, start: i * 0.3, end: i * 0.3 + 0.28 })) };
  return { component: View, calculateMetadata: meta, defaultProps, durationInFrames: 1400, fps: 30, width: W, height: H };
};
