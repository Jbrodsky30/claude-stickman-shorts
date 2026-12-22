import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { lookFor } from "../cast/cast";
import type { HudCue, StatCardData, Theme } from "../episode/types";
import { Goat } from "./Goat";
import { STAND, Stick, StickDefs } from "./Stick";
import { FONT } from "./style";

/** Colour rule of the show: teal = Nibs and the back end, gold = Crown and the System, red = danger. */
export const THEME: Record<Theme, { main: string; text: string; bg: string }> = {
  teal: { main: "#5fe3d0", text: "#dffaf5", bg: "rgba(8,32,34,0.9)" },
  gold: { main: "#ffcf5a", text: "#fff4d6", bg: "rgba(34,26,10,0.9)" },
  red: { main: "#ff5a62", text: "#ffe3e0", bg: "rgba(40,10,16,0.9)" },
};

const cut = (n: number) => `polygon(${n}px 0, 100% 0, 100% calc(100% - ${n}px), calc(100% - ${n}px) 100%, 0 100%, 0 ${n}px)`;

/** Panel with cut corners. The outer box is the border, the inner one the glass. */
const Panel: React.FC<{ theme: Theme; u: number; children: React.ReactNode; style?: React.CSSProperties; pad?: number }> = ({ theme, u, children, style, pad = 26 }) => {
  const t = THEME[theme];
  return (
    <div style={{ filter: `drop-shadow(0 0 ${22 * u}px ${t.main}99)`, ...style }}>
      <div style={{ background: t.main, clipPath: cut(24 * u), padding: 4 * u }}>
        <div style={{ background: `linear-gradient(180deg, ${t.bg}, rgba(8,8,16,0.95))`, backgroundColor: "#0b0c14", clipPath: cut(22 * u), padding: `${pad * u}px ${(pad + 10) * u}px`, color: t.text, fontFamily: FONT.caption, fontWeight: 900 }}>{children}</div>
      </div>
    </div>
  );
};

/** System message. Wide: top left or top right. Tall: across the top, clear of the app buttons. */
export const Hud: React.FC<{ cue: HudCue }> = ({ cue }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const at = Math.round(Number(cue.at ?? 0) * fps);
  if (frame < at) return null;
  const u = Math.min(W, H) / 1080;
  const tall = H > W;
  const theme = cue.theme ?? "gold";
  const s = spring({ frame: frame - at, fps, config: { stiffness: 260, damping: 17 } });
  const pos: React.CSSProperties = tall ? { top: 220 * u, left: 70 * u, right: 150 * u } : { top: 70 * u, width: 640 * u, ...(cue.side === "left" ? { left: 80 * u } : { right: 80 * u }) };
  return (
    <div style={{ position: "absolute", ...pos, transform: `scale(${0.7 + 0.3 * s}, ${s})`, opacity: Math.min(1, s * 2) }}>
      <Panel theme={theme} u={u}>
        <div style={{ fontSize: 54 * u, lineHeight: 1.05, color: THEME[theme].main, textTransform: "uppercase" }}>{cue.title}</div>
        {(cue.lines ?? []).map((l, i) => (
          <div key={i} style={{ fontSize: 34 * u, lineHeight: 1.25, marginTop: 10 * u, opacity: interpolate(frame - at, [6 + i * 6, 11 + i * 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>{l}</div>
        ))}
      </Panel>
    </div>
  );
};

/** Character sheet end screen. Rows with no data yet show as locked. */
export const StatCard: React.FC<{ data: StatCardData; captionSpace: { top: number } }> = ({ data, captionSpace }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const base = Math.min(W, H) / 1080;
  const tall = H > W;
  const u = base * (!data.stats && !tall ? 1.18 : 1); // few rows: draw them bigger
  const theme = data.theme ?? "gold";
  const t = THEME[theme];
  const hot = (k: string) => (data.highlight ?? []).some((h) => h.toLowerCase() === k.toLowerCase());
  const s = spring({ frame, fps, config: { stiffness: 200, damping: 20 } });
  const rowIn = (i: number) => interpolate(frame, [8 + i * 3, 14 + i * 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 0.65 + 0.35 * Math.sin(frame / 5);
  const label = (x: string) => <div style={{ fontSize: 24 * u, letterSpacing: 3 * u, color: t.main, marginTop: 16 * u }}>{x}</div>;
  const chips = (list: string[] | undefined, off: number) =>
    list?.length ? (
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 * u, marginTop: 8 * u }}>
        {list.map((x, i) => (
          <div key={x} style={{ opacity: rowIn(off + i), fontSize: 28 * u, padding: `${7 * u}px ${16 * u}px`, borderRadius: 8 * u, border: `${3 * u}px solid ${hot(x) ? t.main : "#5b5f70"}`, color: hot(x) ? "#0b0c14" : t.text, background: hot(x) ? t.main : "rgba(255,255,255,0.06)" }}>{x}{hot(x) ? "  NEW" : ""}</div>
        ))}
      </div>
    ) : <div style={{ fontSize: 28 * u, color: "#777b8c", marginTop: 8 * u }}>LOCKED</div>;
  const stats = Object.entries(data.stats ?? {}).slice(0, 6);
  const pw = tall ? 250 * u : 370 * u;
  const ph = tall ? 330 * u : 500 * u;
  const who = data.who ?? "milo";
  const boxTop = (tall ? 215 : 50) * base;
  return (
    <AbsoluteFill style={{ background: "rgba(6,6,14,0.72)" }}>
      <div style={{ position: "absolute", left: tall ? 70 * u : 220 * u, right: tall ? 140 * u : 220 * u, top: boxTop, height: captionSpace.top - boxTop - 20 * u, display: "flex", alignItems: "center", transform: `translateY(${(1 - s) * 80 * u}px)`, opacity: s }}>
        <Panel theme={theme} u={u} style={{ width: "100%" }} pad={30}>
          <div style={{ display: "flex", flexDirection: tall ? "column" : "row", gap: (tall ? 10 : 46) * u }}>
            <div style={{ display: "flex", gap: 26 * u, alignItems: "center", flexDirection: tall ? "row" : "column" }}>
              <svg width={pw} height={ph} viewBox="0 0 400 560" style={{ background: "radial-gradient(circle at 50% 45%, #4a4060, #1b1728)", borderRadius: 14 * u, border: `${4 * u}px solid ${t.main}` }} preserveAspectRatio="xMidYMid slice">
                <StickDefs />
                {who === "nibs" ? <Goat x={172} floor={410} scale={1.42} /> : <Stick x={200} floor={560 + 60} scale={0.84} look={{ ...lookFor(who) }} pose={{ ...STAND, armF: [0.36, 0.2], armB: [-0.36, 0.2], headTilt: 0.04 * Math.sin(frame / 20) }} />}
              </svg>
              {tall ? <Head data={data} u={u} main={t.main} /> : null}
            </div>
            <div style={{ flex: 1 }}>
              {tall ? null : <Head data={data} u={u} main={t.main} />}
              {data.hp != null || data.armor != null ? (
                <div style={{ display: "flex", gap: 34 * u, fontSize: 36 * u, marginTop: 14 * u }}>
                  {data.hp != null ? <div style={{ color: hot("hp") ? t.main : t.text }}>HP {data.hp}</div> : null}
                  {data.armor != null ? <div style={{ color: hot("armor") ? t.main : t.text }}>ARMOR {data.armor}</div> : null}
                </div>
              ) : null}
              {label("STATS")}
              {stats.length ? (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 34 * u, rowGap: 8 * u, marginTop: 8 * u }}>
                  {stats.map(([k, v], i) => (
                    <div key={k} style={{ opacity: rowIn(i), color: hot(k) ? t.main : t.text }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 29 * u }}><span>{k.toUpperCase()}</span><span style={{ transform: hot(k) ? `scale(${1 + 0.18 * pulse})` : undefined }}>{v}{hot(k) ? " ▲" : ""}</span></div>
                      <div style={{ height: 12 * u, background: "rgba(255,255,255,0.13)", borderRadius: 6 * u }}><div style={{ height: "100%", width: `${Math.min(100, (v / 20) * 100) * rowIn(i + 1)}%`, background: hot(k) ? t.main : "#9aa0b5", borderRadius: 6 * u }} /></div>
                    </div>
                  ))}
                </div>
              ) : <div style={{ fontSize: 28 * u, color: "#777b8c", marginTop: 8 * u }}>LOCKED</div>}
              {label("SKILLS")}
              {chips(data.skills, 6)}
              {label((data.gear_label ?? "Gear").toUpperCase())}
              {chips(data.gear, 9)}
              {data.note ? <div style={{ fontSize: 28 * u, marginTop: 20 * u, color: t.text, opacity: rowIn(12), fontFamily: FONT.hand, fontWeight: 400 }}>{data.note}</div> : null}
            </div>
          </div>
        </Panel>
      </div>
    </AbsoluteFill>
  );
};

const Head: React.FC<{ data: StatCardData; u: number; main: string }> = ({ data, u, main }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flex: 1, gap: 20 * u }}>
    <div>
      <div style={{ fontSize: 58 * u, lineHeight: 1, color: "#fff" }}>{data.name.toUpperCase()}</div>
      <div style={{ fontSize: 32 * u, marginTop: 8 * u }}>{data.class}{data.level != null ? `  LV ${data.level}` : ""}</div>
    </div>
    <div style={{ textAlign: "center", border: `${5 * u}px solid ${main}`, borderRadius: 14 * u, padding: `${4 * u}px ${20 * u}px` }}>
      <div style={{ fontSize: 20 * u }}>RANK</div>
      <div style={{ fontSize: 70 * u, lineHeight: 1, color: main }}>{data.rank}</div>
    </div>
  </div>
);
