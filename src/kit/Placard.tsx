import React from "react";
import { C, FONT } from "./style";

/** Anything with writing on it: notice, timecard, paper, board, calendar, sign. Drawn at the middle of its place in the frame. */
export interface PlacardData {
  style: "notice" | "timecard" | "paper" | "board" | "calendar" | "sign";
  x?: number; y?: number; scale?: number;
  title?: string;
  lines?: string[];
  struck?: string; // this line is crossed out
  ring?: string; // calendar: this day gets a red ring
  stamp?: string; // big ink stamp over it
  stamp_y?: number; // how far under the middle the stamp sits
}

export const PLACARD_SIZE = { notice: [640, 420], timecard: [420, 620], paper: [560, 700], board: [900, 560], calendar: [620, 600], sign: [620, 220] } as const;
const PAPER = { notice: "#c43a3a", timecard: "#f7edcf", paper: "#fbf8ee", board: "#a8794a", calendar: "#fbf8ee", sign: "#f2f0e6" } as const;

export const Placard: React.FC<{ d: PlacardData; u: number; pop: number; stampT: number }> = ({ d, u, pop, stampT }) => {
  const [w, h] = PLACARD_SIZE[d.style];
  const light = d.style === "notice";
  const ink = light ? "#ffffff" : C.ink;
  const lines = d.lines ?? [];
  const fit = (t: string, max: number, width = w - 60) => Math.min(max, (width / Math.max(1, t.length)) * 1.62);
  const text = (t: string, y: number, size: number, fill = ink, x = 0) => <text x={x} y={y} textAnchor="middle" fontFamily={FONT.caption} fontWeight={900} fontSize={size} fill={fill}>{t}</text>;
  const top = -h / 2;
  let body: React.ReactNode;
  if (d.style === "calendar") {
    const days = ["MON", "TUE", "WED", "THU", "FRI"];
    body = <>
      <rect x={-w / 2} y={top} width={w} height={130} fill="#c43a3a" stroke={C.ink} strokeWidth={9} />
      {text(d.title ?? "THIS WEEK", top + 92, 72, "#fff")}
      {days.map((day, i) => {
        const y = top + 210 + i * 88;
        return <g key={day}>{text(day, y, 66, C.ink, -120)}
          {day === d.ring ? <ellipse cx={-120} cy={y - 22} rx={120} ry={46} fill="none" stroke="#c43a3a" strokeWidth={12} /> : null}
          {lines[i] ? text(lines[i], y - 4, fit(lines[i], 60, 270), C.ink, 150) : null}</g>;
      })}
    </>;
  } else if (d.style === "board") {
    body = <>
      <rect x={-w / 2 + 24} y={top + 24} width={w - 48} height={h - 48} fill="#c59a63" stroke={C.ink} strokeWidth={6} />
      {text(d.title ?? "SHIFTS", top + 104, 70)}
      <g transform={`translate(0,${top + 330}) rotate(-3)`}>
        <rect x={-250} y={-150} width={500} height={290} fill="#fbf8ee" stroke={C.ink} strokeWidth={8} />
        <circle cy={-128} r={16} fill="#c43a3a" stroke={C.ink} strokeWidth={6} />
        {lines.map((l, i) => <React.Fragment key={i}>{text(l, -30 + i * 90, fit(l, 82, 440), i ? C.ink : "#c43a3a")}</React.Fragment>)}
      </g>
      {[-1, 1].map((k) => <path key={k} d={`M${k * 330},${top + 210} l30,-14 l6,34 l-34,8Z`} fill="#fbf8ee" stroke={C.ink} strokeWidth={5} />)}
    </>;
  } else {
    const first = top + (d.title ? 190 : d.style === "sign" ? 140 : 120);
    const gap = d.style === "paper" ? 84 : 98;
    body = <>
      {d.title ? <>{text(d.title, top + 92, fit(d.title, 68))}<path d={`M${-w / 2 + 34},${top + 120} H${w / 2 - 34}`} stroke={ink} strokeWidth={7} /></> : null}
      {lines.map((l, i) => {
        const size = fit(l, d.style === "paper" ? 58 : 80);
        const wide = (l.length * size) / 1.7;
        return <g key={i}>{text(l, first + i * gap, size)}{l === d.struck ? <path d={`M${-wide / 2 - 14},${first + i * gap - size * 0.3} L${wide / 2 + 14},${first + i * gap - size * 0.42}`} stroke={light ? "#2a0a10" : "#c43a3a"} strokeWidth={13} strokeLinecap="round" /> : null}</g>;
      })}
      {d.style === "timecard" && lines.length < 3 ? [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${-w / 2 + 40},${h / 2 - 50 - i * 46} H${w / 2 - 40}`} stroke="#b7a67c" strokeWidth={5} />) : null}
      {d.style === "paper" ? <path d={`M${-w / 2 + 60},${h / 2 - 70} H${w / 2 - 60}`} stroke={C.ink} strokeWidth={6} /> : null}
    </>;
  }
  const k = stampT < 0 ? 0 : stampT < 4 ? 1.9 - 0.9 * (stampT / 4) : 1;
  return (
    <g transform={`scale(${u * (d.scale ?? 1) * pop})`} strokeLinejoin="round">
      <rect x={-w / 2 + 14} y={top + 16} width={w} height={h} rx={8} fill="#000" opacity={0.3} />
      <rect x={-w / 2} y={top} width={w} height={h} rx={8} fill={PAPER[d.style]} stroke={C.ink} strokeWidth={10} />
      {body}
      {d.stamp && k ? <g transform={`translate(0,${d.stamp_y ?? 0}) rotate(-11) scale(${k})`}><rect x={-w * 0.46} y={-58} width={w * 0.92} height={116} rx={12} fill="#ffffff" fillOpacity={0.72} stroke="#1f8f7f" strokeWidth={13} /><text y={32} textAnchor="middle" fontFamily={FONT.caption} fontWeight={900} fontSize={fit(d.stamp, 92, w * 0.74)} fill="#1f8f7f">{d.stamp}</text></g> : null}
    </g>
  );
};

/** Comic sound word, e.g. KNOCK KNOCK, so the joke works with the sound off. t = frames since it appeared. */
export const Bang: React.FC<{ text: string; x: number; y: number; u: number; t: number }> = ({ text, x, y, u, t }) => {
  if (t < 0 || t > 32) return null;
  const k = t < 4 ? 0.4 + 0.2 * t : 1 + 0.05 * Math.sin(t * 1.8) * Math.exp(-t / 9);
  return (
    <text transform={`translate(${x},${y}) rotate(-7) scale(${k * u})`} textAnchor="middle" fontFamily={FONT.caption} fontWeight={900} fontSize={118} fill="#fff3b0" stroke={C.ink} strokeWidth={22} strokeLinejoin="round" paintOrder="stroke" opacity={t > 26 ? (32 - t) / 6 : 1}>{text}</text>
  );
};
