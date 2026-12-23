import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, type CalculateMetadataFunction, Easing, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { lookFor, SIZE } from "../cast/cast";
import { Glow, Grain, LightRays, TimerCard } from "../kit/Atmos";
import { Goat } from "../kit/Goat";
import { Hud, StatCard, THEME } from "../kit/Hud";
import { Dustrat, Thrum } from "../kit/Monsters";
import { Captions, type CapLine, Vignette } from "../kit/Overlays";
import { EatenProp, HOLD_ANGLE, PlacedProp, PropArt, type PropName } from "../kit/Props";
import { type Look, STAND, Stick, StickDefs } from "../kit/Stick";
import { C, FONT } from "../kit/style";
import { Outro } from "../kit/Outro";
import { Bang, Placard, PLACARD_SIZE } from "../kit/Placard";
import { LevelTag, PhoneMessage, SpeedLines, Stamp } from "../kit/Cards";
import { BiteDoor, Gate, Grime, LightsOut, Pit, RedSeal, Shaft, StaffDoor } from "../sets/Features";
import { Cave, Home, PitFloor } from "../sets/Rooms";
import { ClawShadow, GoatShadow, Closet, Crowd, Footprints, GunkWall, JobLight, Memories, MopShadow, Office, PaintedDoor, PayWindow, SignDoor, TimeRack } from "../sets/Places";
import { Dining, Square, TrophyHall } from "../sets/Ep2";
import { ART } from "./Art";
import { BackEnd, Ward } from "../sets/Staff";
import { hallTorches, TorchHall, Village } from "../sets/Village";
import { FPS, type LaidShot, layout } from "./layout";
import { mixDuck } from "./mixDuck";
import { charAt, type EatEvent, eatEvents, HEAD_AT, PERSON, stageFor } from "./staging";
import type { EpisodeScript, Mood, SetName } from "./types";

export type EpisodeFormat = "wide" | "tall";
export interface EpisodeProps { script: EpisodeScript; format: EpisodeFormat; [key: string]: unknown }

export const episodeMetadata: CalculateMetadataFunction<EpisodeProps> = ({ props }) => {
  const [width, height] = props.format === "tall" ? [1080, 1920] : [1920, 1080];
  return { width, height, fps: FPS, durationInFrames: layout(props.script).total };
};

const FACE: Record<Mood, Pick<Look, "mouth" | "brows" | "browLift" | "wideEyes">> = {
  terrified: { mouth: "shock", brows: 2, wideEyes: true },
  grin: { mouth: "grin", brows: 1 },
  fake_sad: { mouth: "fake_sad", brows: 2 },
  lying: { mouth: "smile", brows: 0, browLift: 1 },
  neutral: { mouth: "flat", brows: 0 },
  happy: { mouth: "smile", brows: 0 },
  sad: { mouth: "frown", brows: 1 },
  angry: { mouth: "frown", brows: -1 },
  worried: { mouth: "flat", brows: 1 },
  surprised: { mouth: "shock", brows: 1, wideEyes: true },
  smug: { mouth: "smirk", brows: -1 },
  scared: { mouth: "shock", brows: 2, wideEyes: true },
};

/** Caption colour per speaker, so one storyteller doing every voice can be followed with the sound off. */
const VOICE_COLOR = (who?: string) => (!who || who === "narrator" ? undefined : who === "kane" ? "#ff9a8a" : who === "skill" ? "#ffe03d" : who === "milo" ? "#9fe8b4" : "#9fd2ff");

const MONSTERS = ["nibs", "thrum", "dustrat"];

const SetArt: React.FC<{ set: SetName; W: number; H: number; ground: number; frame: number; camX: number; ownDoor: boolean; ownTable: boolean }> = ({ set, W, H, ground, frame, camX, ownDoor, ownTable }) => {
  const u = Math.min(W, H) / 1080;
  const p = { width: W, height: H, ground, frame };
  switch (set) {
    case "village": return <Village width={W} height={H} ground={ground} camX={camX} />;
    case "hall": return (
      <>
        <TorchHall {...p} />
        {hallTorches(W, H).map(([x, y], i) => <Glow key={i} id={`tg${i}`} x={x} y={y} r={170 * u * (1 + 0.05 * Math.sin(frame / 3 + i))} color="#ff9a3c" strength={0.45} />)}
      </>
    );
    case "home": return <Home {...p} table={ownTable} />;
    case "cave": return <Cave {...p} />;
    case "pit": return <PitFloor {...p} />;
    case "backend": return <BackEnd {...p} door={ownDoor} />;
    case "ward": return <Ward {...p} />;
    case "square": return <Square {...p} camX={camX} />;
    case "trophy": return <TrophyHall {...p} camX={camX} />;
    case "dining": return <Dining {...p} />;
    case "closet": return <Closet {...p} />;
    case "office": return <Office {...p} />;
    default: return (
      <>
        <defs>
          <radialGradient id="plainBg" cx="0.5" cy="0.45" r="0.75">
            <stop offset="0" stopColor="#d9c3a5" />
            <stop offset="1" stopColor="#8f7a68" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#plainBg)" />
        <rect y={ground} width={W} height={H - ground} fill="#6f5d50" />
        <rect y={ground} width={W} height={10 * u} fill="#5a4a40" />
      </>
    );
  }
};

/** Dust puffs when someone hits the floor. */
const Puffs: React.FC<{ x: number; y: number; t: number; s: number }> = ({ x, y, t, s }) => (t < 0 || t > 18 ? null : (
  <g opacity={1 - t / 18}>
    {[-1, 1].flatMap((d) => [0, 1, 2].map((i) => <circle key={`${d}${i}`} cx={x + d * (90 + i * 70 + t * (9 + i * 3)) * s} cy={y - (12 + i * 16 + t * 2) * s} r={(26 + t * 2.2 - i * 4) * s} fill="#d8cbe0" stroke={C.ink} strokeWidth={3 * s} />))}
  </g>
));

const star = (r: number) => `M${Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2; const q = i % 2 ? r * 0.45 : r; return `${Math.cos(a) * q},${Math.sin(a) * q}`; }).join("L")}Z`;

const ShotView: React.FC<{ shot: LaidShot; index: number }> = ({ shot, index }) => {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const st = stageFor(shot, W, H);
  const { u, s: S, floor, framing } = st;
  const progress = interpolate(frame, [0, shot.frames], [0, 1], { extrapolateRight: "clamp" });
  const camX = (shot.camera?.pan ?? 0) * W * 0.15 * progress;
  const speaking = shot.lines.find((l) => frame >= l.start && frame < l.start + l.frames)?.speaker;
  const features = shot.features ?? [];
  const pitCue = features.find((f) => f.type === "pit");
  const pitTop = floor - 12 * S;
  const pit = pitCue ? { x: (pitCue.x ?? 0.5) * W, w: (pitCue.width ?? 0.8) * PERSON * S } : undefined;
  const cues = (shot.characters ?? []).filter((c) => !(framing === "over" && c.who === shot.over));
  const eats = eatEvents({ characters: cues, props: shot.props });
  const dx = shot.set === "village" ? camX * 0.9 : 0;
  const chars = cues.map((c, i) => {
    const a = charAt(c, i, frame, st, pit, eats);
    const headFirst = framing === "close" && c.who === "nibs"; // close on Nibs: x is where his face is
    const s = S * (c.scale ?? 1) * (SIZE[c.who] ?? 1);
    const y = floor - a.lift - (c.up ?? 0) * PERSON * S;
    const top = c.who === "nibs" ? 400 : c.who === "thrum" ? 700 : c.who === "dustrat" ? 170 : a.hipH + 190 + 18 + 136 * (lookFor(c.who).headScale ?? 1);
    return { c, i, a, s, x: a.x - dx - (headFirst ? a.facing * 150 * s : 0), y, headTop: y - top * s, chest: y - (c.who === "nibs" ? 180 : c.who === "thrum" ? 190 : c.who === "dustrat" ? 70 : a.hipH + 80) * s };
  });
  // Held by the collar: the one who is grabbed hangs from the fist of the one with "grip", over the pit.
  const gripper = chars.find((k) => k.a.action === "grip");
  const held = gripper && chars.find((k) => k.a.action === "grabbed");
  if (gripper && held) {
    const g = gripper;
    held.x = g.x + g.a.facing * (214 * g.s + 30 * held.s);
    held.y = g.y - 436 * g.s + (held.a.hipH + 178) * held.s + Math.sin(frame / 9) * 5 * S;
    held.headTop = held.y - (held.a.hipH + 344) * held.s;
    if (pit) pit.x = held.x + pit.w * 0.24 * g.a.facing;
  }
  const byWho = (who: string | undefined) => chars.find((k) => k.c.who === who);
  const focus = byWho(shot.focus) ?? chars.find((k) => k.c.who !== shot.over) ?? chars[0];

  // Background: zoomed with the framing, slid sideways per shot so cuts never reuse the same view.
  const z = st.setZoom;
  const wall = floor - 34 * S;
  const ty = Math.min(0, Math.max(H - z * H, wall - z * st.setGround));
  const side = shot.set === "backend" ? 0.35 + 0.4 * random(`bg${index}`) : random(`bg${index}`);
  const tx = -(z - 1) * W * side;
  const blur = framing === "close" ? 7 * u : framing === "over" ? 2.5 * u : 0;

  // Camera: slow push toward the subject, feet line kept still so nobody sinks into the captions.
  const push = shot.camera?.push ?? (framing === "close" ? 1.08 : 1.04);
  const shakeFrom = Math.round(Number(shot.camera?.shakeAt ?? 0) * FPS);
  const q = frame - shakeFrom;
  const shake = q >= 0 && shot.camera?.shake ? shot.camera.shake * u * Math.exp(-q / 9) : 0;
  const sx = (random(`sx${frame}`) - 0.5) * 2 * shake;
  const sy = (random(`sy${frame}`) - 0.5) * 2 * shake;
  const pf = frame - Math.round(Number(shot.camera?.punchAt ?? 0) * FPS);
  const punch = shot.camera?.punch ? 1 + (shot.camera.punch - 1) * interpolate(pf, [0, 3, 6], [0, 1.12, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const ox = focus ? (focus.x / W) * 100 : 50;
  const oy = framing === "close" ? 42 : (floor / H) * 100;

  const eyesClosed = (i: number) => (frame + i * 41) % 104 > 100;
  const heldPos = (e: EatEvent): [number, number] => {
    if (e.from?.type === "held") {
      const h = chars[e.from.who];
      return e.kind === "belt" ? [h.x, h.y - 254 * h.s] : [h.x + h.a.facing * (cues[e.from.who].hold2 === e.kind ? -70 : 110) * h.s, h.y - 250 * h.s];
    }
    if (e.from?.type === "placed") { const p = shot.props![e.from.index]; return [p.x * W - dx, floor - 60 * S]; }
    return [W / 2, floor - 200 * S];
  };

  const art = (layer: "back" | "mid" | "front") => features.map((f, i) => {
    if (f.type !== "art" || (f.layer ?? "back") !== layer) return null;
    const A = ART[f.name ?? ""];
    if (!A) throw new Error(`unknown art "${f.name}"`);
    const since = (cue: typeof f.at) => (cue === undefined ? -1 : frame - Math.round(Number(cue) * FPS));
    return <A key={`a${i}`} f={f} x={(f.x ?? 0.5) * W} W={W} H={H} u={u} S={S} floor={floor} frame={frame} t={f.at === undefined ? (["note", "painting", "move"].includes(f.name!) ? frame : -1) : since(f.at)} q={since(f.off)} tall={st.tall} progress={progress} />;
  });
  const draw = ({ c, i, a, s, x, y, headTop, chest }: (typeof chars)[number]) => {
    if (a.hidden) return null;
    const talking = speaking === c.who;
    const inPit = pit && ["fall", "climb", "rise", "lurk", "hang"].includes(a.action);
    const shadowR = (c.who === "thrum" ? 300 : c.who === "nibs" ? 170 : 105) * s;
    let body: React.ReactNode;
    if (c.who === "nibs") {
      const gs = s * 2;
      const lit = (shot.effects ?? []).some((e) => e.who === "nibs" && e.color !== undefined && frame >= Number(e.at ?? 0) * FPS);
      body = <Goat x={x} floor={y - (a.walking ? Math.abs(Math.sin(frame / 3)) * 8 * s : 0)} scale={gs} facing={a.facing} walking={a.walking} phase={x / (260 * gs)} chew={a.action === "eat" ? 0 : 0.3 * (Math.sin(frame / 5) + 1)} mouthOpen={a.mouthOpen || (talking ? 1 : 0)} brow={a.mood === "angry" ? 1 : a.mood === "worried" ? -0.6 : undefined} eyeGlow={lit ? 1 : 0} asleep={a.action === "sleep"} badge={c.tag} mouthful={a.hold ? <g transform={a.hold === "name_badge" ? `translate(26,0) scale(${0.55 * a.facing},0.55)` : a.hold === "talon" ? "translate(-10,-26) rotate(66) scale(0.36)" : "scale(0.36)"}><PropArt kind={a.hold} frame={frame} /></g> : undefined} />;
      if (a.action === "sleep" || a.action === "grabbed") {
        const cy = y - 120 * gs;
        body = <g>
          <g transform={a.action === "sleep" ? undefined : `rotate(180 ${x} ${cy})`}>{body}</g>
          {a.action === "sleep" ? [0, 1, 2].map((k) => { const t = ((frame + k * 22) % 66) / 66; return <text key={k} x={x + (90 + t * 90) * s} y={y - (210 + t * 190) * s} fontFamily={FONT.caption} fontWeight={900} fontSize={(44 + t * 44) * s} fill="#fff" stroke={C.ink} strokeWidth={8 * s} paintOrder="stroke" opacity={1 - t}>Z</text>; }) : null}
        </g>;
      }
    } else if (c.who === "thrum") body = <Thrum sunk={a.action === "lurk"} x={x} floor={y} scale={s} facing={a.facing} frame={frame} jaw={a.mouthOpen || (talking ? 0.6 : 0.15)} swipe={a.action === "swing" ? Math.max(0, Math.sin(frame / 7)) : a.action === "raise" ? 0.7 : 0} id={`th${i}`} />;
    else if (c.who === "dustrat") body = <Dustrat x={x} floor={y} scale={s} facing={a.facing} frame={frame + i * 9} walking={a.walking} />;
    else {
      const face = FACE[a.mood];
      const mouth = talking ? (random(`m${c.who}${Math.floor(frame / 4)}`) > 0.45 ? "open" : face.mouth) : face.mouth;
      const look: Look = { ...lookFor(c.who), ...face, mouth, torn: c.sleeve === false, bare: c.no_sleeves, ...((c.cap_at ?? 0) * FPS > frame ? {} : c.cap === "cut" ? { capCut: true } : c.cap === "none" ? { workCap: undefined } : {}) };
      const p = talking ? { ...a.pose, headTilt: (a.pose.headTilt ?? 0) + 0.04 * Math.sin(frame / 3) } : a.pose;
      const held = (k?: PropName) => (k ? <g transform={`scale(${a.facing},1) rotate(${HOLD_ANGLE[k] ?? 0})${k === "glove" ? " translate(0,40) scale(0.42)" : ""}`}><PropArt kind={k} frame={frame} /></g> : undefined);
      const losesBelt = c.belt === false || (!!c.belt && !a.belt);
      body = (
        <Stick
          x={x} floor={y} hip={[x, y - a.hipH * s]} rot={a.rot} scale={s} look={look} facing={a.facing} pose={p}
          holdF={held(a.hold)} holdB={held(a.hold2)} belt={a.belt ? <PropArt kind="belt" /> : c.who === "milo" && a.hold !== "keys" && a.action !== "limp" ? <g transform={`translate(${-40 * a.facing},6)`}><PropArt kind="keys" frame={frame} /></g> : undefined}
          noodle={a.action === "limp" ? frame : undefined}
          pantsDown={losesBelt} eyesClosed={a.dizzy > 0 || a.action === "flinch" ? true : eyesClosed(i)}
        />
      );
    }
    const lying = Math.abs(a.rot) > 60;
    const hx = lying ? x - a.facing * 330 * s : x;
    const hy = lying ? y - 210 * s : headTop - 10 * s;
    return (
      <g key={`${c.who}${i}`}>
        {a.lift >= 0 && !inPit && a.action !== "tumble" ? <ellipse cx={x} cy={floor + 4 * S - (c.up ?? 0) * PERSON * S} rx={shadowR * (lying ? 2.6 : 1) * Math.max(0.3, 1 - a.lift / (700 * s))} ry={15 * s} fill="#000" opacity={0.34} /> : null}
        <g clipPath={inPit ? "url(#pitClip)" : undefined}>{body}</g>
        {a.helmets && !MONSTERS.includes(c.who) ? Array.from({ length: a.helmets }, (_, k) => {
          const r = 68 * (lookFor(c.who).headScale ?? 1) * s;
          return <g key={`he${k}`} transform={`translate(${x + (a.pose.lean + (a.pose.headTilt ?? 0)) * 250 * s + Math.sin(frame / 6 + k) * 3 * k * s},${headTop + r * 0.92 - k * 62 * s}) rotate(${[0, -7, 9][k % 3] + Math.sin(frame / 7 + k) * 2 * k}) scale(${(r * 1.12) / 96})`}><PropArt kind="helmet" /></g>;
        }) : null}
        {a.action === "hit" && a.impact >= 0 && a.impact < 8 ? <path d={star(150 * s * (0.6 + a.impact / 10))} transform={`translate(${x + a.facing * 90 * s},${chest - 60 * s}) rotate(${frame * 9})`} fill="#fff3b0" stroke="#ff8a3c" strokeWidth={14 * s} strokeLinejoin="round" /> : null}
        {a.action !== "hit" ? <Puffs x={x} y={floor} t={a.impact} s={s} /> : null}
        {a.dizzy > 0
          ? [0, 1, 2].map((k) => {
              const an = frame / 7 + (k * Math.PI * 2) / 3;
              return <path key={k} d={star(24 * s)} transform={`translate(${hx + Math.cos(an) * 105 * s},${hy + Math.sin(an) * 30 * s})`} fill="#ffe27a" stroke={C.ink} strokeWidth={5 * s} strokeLinejoin="round" />;
            })
          : null}
        {c.hat && c.who === "nibs" ? <g transform={`translate(${x + a.facing * 150 * s},${y - 352 * s}) rotate(${10 * a.facing}) scale(${1.08 * s})`}><PropArt kind="sleeve" /></g> : null}
        {c.tag && c.who !== "nibs" && !lying && !["fall", "tumble", "land", "slip", "climb"].includes(a.action) ? (
          <g transform={`translate(${Math.min(W - 130 * u, Math.max(130 * u, x))},${Math.max(60 * u, headTop - 62 * u)})`}>
            <rect x={-(c.tag.length * 11.5 + 24) * u} y={-27 * u} width={(c.tag.length * 23 + 48) * u} height={54 * u} rx={10 * u} fill="#17131f" stroke={THEME.gold.main} strokeWidth={4 * u} />
            <text y={12 * u} textAnchor="middle" fontFamily={FONT.caption} fontWeight={900} fontSize={33 * u} fill={THEME.gold.main}>{c.tag}</text>
          </g>
        ) : null}
      </g>
    );
  };

  const placedEaten = (i: number) => eats.some((e) => e.from?.type === "placed" && e.from.index === i && frame >= e.at);
  const fg = framing === "over" && shot.over && !MONSTERS.includes(shot.over) ? shot.over : null;
  const fgLeft = focus ? focus.x > W * 0.5 : true;
  const fgS = ((st.tall ? 0.62 : 1.3) * H) / PERSON;

  const placed = (front: boolean) => (shot.props ?? []).map((p, i) => {
          if (!!p.front !== front) return null;
          const at = Number(p.at ?? 0) * FPS;
          if (frame < at || placedEaten(i) || (p.until !== undefined && frame >= Number(p.until) * FPS)) return null;
          const pop = p.at === undefined ? 1 : interpolate(frame - at, [0, 4, 7], [0.2, 1.15, 1], { extrapolateRight: "clamp" });
          const slide = p.go === undefined ? progress : interpolate(frame / FPS - Number(p.go), [0, p.took ?? 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
          return <PlacedProp key={`p${i}`} kind={p.kind} x={(p.to === undefined ? p.x : p.x + (p.to - p.x) * slide) * W - dx} floor={floor + (p.kind === "puddle" ? 24 : 6) * S} lift={((p.y ?? 0) + ((p.to_y ?? p.y ?? 0) - (p.y ?? 0)) * slide) * PERSON * S} angle={p.angle} scale={S * (p.scale ?? 1) * pop} state={p.state} frame={frame} />;
  });

  return (
    <AbsoluteFill style={{ transform: `translate(${sx}px,${sy}px) scale(${(1 + (push - 1) * progress + shake / W * 2.4) * punch})`, transformOrigin: `${ox}% ${oy}%` }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: "absolute", inset: 0, filter: blur ? `blur(${blur}px)` : undefined }}>
        <rect width={W} height={H} fill="#14111c" />
        <g transform={`translate(${tx},${ty}) scale(${z})`}>
          <SetArt set={shot.set} W={W} H={H} ground={st.setGround} frame={frame} camX={camX / z} ownTable={!(shot.props ?? []).some((p) => p.kind === "table") && framing !== "close"} ownDoor={!features.some((f) => ["staff_door", "bite_door", "sign_door", "break_room", "time_rack", "mop_shadow"].includes(f.type))} />
        </g>
      </svg>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <StickDefs />
        {features.map((f, i) => {
          const x = f.type === "pit" ? pit!.x : (f.x ?? 0.5) * W;
          const at = Number(f.at ?? 0);
          if (f.type === "art") return null; // drawn in its own layer
          if (f.type === "red_seal") return <RedSeal key={i} x={x} y={H * (st.tall ? 0.24 : 0.27)} r={(st.tall ? 170 : 190) * u} t={frame / FPS - at} />;
          if (f.type === "staff_door") return <g key={i} opacity={f.gone === undefined ? 1 : interpolate(frame / FPS - Number(f.gone), [0, 0.5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}><StaffDoor x={x} floor={floor - 20 * S} s={S} frame={frame} bitten={f.off !== undefined && frame >= Number(f.off) * FPS} open={f.at === undefined ? 0 : f.at === 0 ? 1 : interpolate(frame / FPS - at, [0, 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} /></g>;
          if (f.type === "shaft") return <Shaft key={i} x={x} W={W} H={H} u={u} frame={frame} />;
          if (f.type === "bite_door") return <BiteDoor key={i} x={x} floor={floor - 20 * S} s={S} frame={frame} t={frame - Math.round(at * FPS)} />;
          if (f.type === "gate") return <Gate key={i} x={x} floor={floor - 6 * S} s={S} t={f.at === undefined ? -1 : f.at === 0 ? 9 : frame / FPS - at} up={f.off === undefined ? 0 : interpolate(frame / FPS - Number(f.off), [0, 1.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />;
          if (f.type === "lights_out") return <LightsOut key={i} W={W} H={H} t={f.at === 0 ? 99 : frame / FPS - at} />;
          if (f.type === "grime") return <Grime key={i} x={x} floor={floor} s={S} frame={frame} wiped={f.at === undefined ? 0 : f.at === 0 ? 1 : interpolate(frame / FPS - at, [0, 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />;
          const ramp = (cue: typeof f.at, sec: number) => (cue === undefined ? 0 : cue === 0 ? 1 : interpolate(frame / FPS - Number(cue), [0, sec], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
          const base = { x, floor: floor - 14 * S, s: S, frame };
          switch (f.type) {
            case "job_light": return <JobLight key={i} {...base} broken={f.at === undefined ? -1 : frame - at * FPS} />;
            case "gunk_wall": return <GunkWall key={i} W={W} {...base} />;
            case "memories": return <Memories key={i} W={W} H={H} u={u} frame={frame} />;
            case "sign_door": return <SignDoor key={i} {...base} text={f.text} rattle={f.at !== undefined && frame >= at * FPS && frame < at * FPS + 14 ? 1 : 0} />;
            case "break_room": return <SignDoor key={i} {...base} text="BREAK ROOM" peek />;
            case "closet_door": return <SignDoor key={i} {...base} wood broom={f.width !== undefined} rattle={f.at !== undefined && frame >= at * FPS ? 0.5 : 0} off={ramp(f.off, 0.35)} />;
            case "time_rack": return <TimeRack key={i} {...base} lit={f.at !== undefined && frame >= at * FPS} />;
            case "mop_shadow": return f.at !== undefined && frame < at * FPS ? null : <MopShadow key={i} {...base} near={f.to ? progress * f.to : 0} />;
            case "claw_shadow": return <ClawShadow key={i} x={x} W={W} H={H} floor={floor} frame={frame} up={f.at === undefined ? 1 : ramp(f.at, 0.8)} back={ramp(f.off, 1.1)} />;
            case "goat_shadow": return <GoatShadow key={i} x={x} W={W} H={H} floor={floor - 10 * S} frame={frame} up={f.at === undefined ? 1 : ramp(f.at, 0.8)} />;
            case "footprints": {
              const x1 = (f.to ?? 0.8) * W;
              const n = Math.max(3, Math.round(Math.abs(x1 - x) / (150 * S)));
              return <Footprints key={i} x0={x} x1={x1} y={floor + 14 * S} s={S} shown={(frame - at * FPS) / 8 + 1} count={n} />;
            }
            case "pay_window": return <PayWindow key={i} {...base} shut={ramp(f.at, 0.2)} />;
            case "painted_door": return <PaintedDoor key={i} {...base} wiped={ramp(f.at, 0.4) * (1 - ramp(f.off, 0.9))} />;
            case "crowd": return null; // drawn in front of everyone, below
          }
          return <Pit key={i} x={x} w={pit!.w} top={pitTop} H={H} s={S} frame={frame} />;
        })}
        {art("back")}
        {pit ? <defs><clipPath id="pitClip"><rect x={-W} y={-H} width={W * 3} height={H + pitTop} /><rect x={pit.x - pit.w / 2 + 14 * S} y={pitTop - 2} width={pit.w - 28 * S} height={H} /></clipPath></defs> : null}
        {(shot.placards ?? []).map((d, i) => {
          const at = Number(d.at ?? 0) * FPS;
          if (frame < at) return null;
          const pop = d.at === undefined ? 1 : interpolate(frame - at, [0, 4, 7], [0.3, 1.1, 1], { extrapolateRight: "clamp" });
          const half = (PLACARD_SIZE[d.style][0] / 2) * u * (d.scale ?? 1) + 24 * u; // keep it inside the frame, tall video too
          return <g key={`pl${i}`} transform={`translate(${Math.min(W - half, Math.max(half, (d.x ?? 0.5) * W))},${(d.y ?? 0.42) * H})`}><Placard d={d} u={u} pop={pop} stampT={d.stamp ? frame - Number(d.stamp_at ?? 0) * FPS : -1} /></g>;
        })}
        {(shot.effects ?? []).map((e, i) => {
          const p = byWho(e.who);
          if (!p) return null;
          const at = Number(e.at ?? 0) * FPS;
          const k = interpolate(frame, [at, at + 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const rad = Math.min(720 * p.s, 760 * u);
          if (e.type === "glow") return <Glow key={`e${i}`} id={`eg${i}`} x={p.x} y={p.chest} r={rad * k} color={e.color ?? "#ffd66b"} strength={0.75 * k} />;
          if (e.type === "rays") return <LightRays key={`e${i}`} x={p.x} y={p.chest} len={rad * 1.1 * k} color={e.color ?? "#ffe08a"} t={frame / 30} opacity={k} count={11} />;
          return null;
        })}
        {chars.filter((k) => k.c.behind).map(draw)}
        {art("mid")}
        {placed(false)}
        {(gripper ? [...chars.filter((k) => k !== gripper), gripper] : chars).filter((k) => !k.c.behind).map(draw)}
        {placed(true)}
        {art("front")}
        {(shot.effects ?? []).map((e, i) => {
          const from = byWho(e.who), to = byWho(e.to);
          const k = (frame - Number(e.at ?? 0) * FPS) / 16;
          if (e.type !== "trail" || !from || !to || k < 0) return null;
          // sparks of light running in an arc from one to the other
          return <g key={`tr${i}`}>{Array.from({ length: 16 }, (_, j) => {
            const q = Math.min(1, k) * (j / 15);
            const fade = Math.max(0, Math.min(1, 2.4 - k)) * (0.35 + 0.65 * (j / 15));
            const px = from.x + (to.x - from.x) * q, py = from.chest + (to.chest - from.chest) * q - Math.sin(Math.PI * q) * 260 * S + Math.sin(frame / 3 + j) * 6 * S;
            return <g key={j} opacity={fade}><circle cx={px} cy={py} r={(16 + 22 * (j / 15)) * S} fill={e.color ?? "#5fe3d0"} opacity={0.55} /><circle cx={px} cy={py} r={(7 + 12 * (j / 15)) * S} fill="#eafffb" /></g>;
          })}</g>;
        })}
        {(shot.effects ?? []).map((e, i) => {
          const p = byWho(e.who);
          const t = frame - Number(e.at ?? 0) * FPS;
          if (e.type !== "heartbeat" || !p || t < 0) return null;
          const b = (t % 24) / 24;
          const hb = 1 + 0.35 * Math.exp(-b * 7);
          return (
            <g key={`hb${i}`} transform={`translate(${p.x},${p.chest - 40 * p.s})`}>
              <Glow id={`hbg${i}`} x={0} y={0} r={230 * p.s} color="#ff4a5a" strength={0.7 * Math.exp(-b * 3)} />
              {[0, 0.5].map((o) => { const w = (b + o) % 1; return <circle key={o} r={(70 + w * 380) * p.s} fill="none" stroke={e.color ?? "#ff5a62"} strokeWidth={9 * p.s} opacity={(1 - w) * 0.9} />; })}
              <path d="M0,46 L-50,-6 Q-60,-50 -26,-50 Q-6,-48 0,-26 Q6,-48 26,-50 Q60,-50 50,-6Z" transform={`scale(${p.s * 0.95 * hb})`} fill="#ff4a5a" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
            </g>
          );
        })}
        {eats.map((e, i) => {
          const g = chars[e.eater];
          const [x0, y0] = heldPos(e);
          return <EatenProp key={`eat${i}`} id={`eat${i}`} kind={e.kind} t={frame - e.at} x0={x0} y0={y0} mx={g.x + g.a.facing * 118 * g.s * 2} my={g.y - 108 * g.s * 2} facing={g.a.facing} scale={S * (e.from?.type === "placed" ? shot.props?.[e.from.index].scale ?? 1 : 1.05)} />;
        })}
        {features.some((f) => f.type === "crowd") ? <Crowd W={W} H={H} y={H * (st.tall ? 0.58 : 0.72)} s={u * 0.8} frame={frame} /> : null}
        {(shot.flashes ?? []).map((l, i) => <SpeedLines key={`fl${i}`} W={W} H={H} t={frame - Math.round(Number(l.at ?? 0) * FPS)} color={l.color ?? "#ffffff"} />)}
        {(shot.levels ?? []).map((l, i) => {
          const p = byWho(l.who);
          const at = Number(l.at ?? 0) * FPS;
          if (frame < at || (l.until !== undefined && frame >= Number(l.until) * FPS)) return null;
          const k = u * (l.scale ?? 1) * (st.tall ? 0.92 : 1);
          const hats = p ? Math.max(0, p.a.helmets - 1) * 62 * p.s : 0;
          const lx = Math.min(W - 160 * k, Math.max(160 * k, l.x !== undefined ? l.x * W : p ? p.x : W / 2));
          const ly = Math.max(74 * k + (st.tall ? 200 * u : 14 * u), l.y !== undefined ? l.y * H : p ? p.headTop - hats - 84 * k : H * 0.2);
          return <LevelTag key={`lv${i}`} x={lx} y={ly} k={k} name={l.name} lv={l.lv} big={l.big} t={frame - at} roll={l.roll === undefined ? -1 : frame - Number(l.roll) * FPS} rollEnd={l.roll_end === undefined ? undefined : frame - Number(l.roll_end) * FPS} end={l.end} />;
        })}
        {(shot.bangs ?? []).map((b, i) => <Bang key={`b${i}`} text={b.text} x={Math.min(W - (b.text.length * 42 + 30) * u, Math.max((b.text.length * 42 + 30) * u, (b.x ?? 0.5) * W))} y={(b.y ?? 0.2) * H} u={u} t={frame - Math.round(Number(b.at ?? 0) * FPS)} />)}
        {fg ? (
          <g style={{ filter: "brightness(0.8)" }}>
            <Stick x={W * (fgLeft ? (st.tall ? 0.1 : 0.15) : st.tall ? 0.9 : 0.85)} floor={H * (st.tall ? 0.52 : 0.6) + HEAD_AT * fgS * PERSON} scale={fgS} look={lookFor(fg)} facing={fgLeft ? 1 : -1} back pose={{ ...STAND, lean: 0.03, headTilt: 0.03 * Math.sin(frame / 22) }} />
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

export const Episode: React.FC<EpisodeProps> = ({ script }) => {
  const { shots } = layout(script);
  const { width: W, height: H } = useVideoConfig();
  const st = stageFor({}, W, H);
  const caps: CapLine[] = [];
  const spans: [number, number][] = [];
  for (const s of shots) {
    s.lines.forEach((l, i) => {
      const start = s.start + l.start;
      const next = s.lines[i + 1];
      const end = next ? s.start + next.start : Math.min(s.start + s.frames, start + l.frames + 12);
      if (!s.outro) caps.push({ start, end, words: l.words, yellow: (l.highlight ?? []).map((w) => w.toUpperCase()), color: VOICE_COLOR(l.speaker) });
      spans.push([start, start + l.frames]);
    });
  }
  const duck = mixDuck(spans);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {shots.map((s, i) => (
        <Sequence key={i} from={s.start} durationInFrames={s.frames}>
          <ShotView shot={s} index={i} />
          {s.card ? <StatCard data={s.card} captionSpace={{ top: st.capTop }} /> : null}
          {s.timer ? <TimerCard label={s.timer.label} from={s.timer.from} accent={s.timer.color ?? "#ff8a5c"} {...(st.tall ? { right: 150 * st.u, top: 220 * st.u } : {})} /> : null}
          {s.lines.map((l, j) => (l.audio ? <Sequence key={`a${j}`} from={l.start} layout="none"><Audio src={staticFile(l.audio)} /></Sequence> : null))}
          {(s.sfx ?? []).map((x, j) => (
            <Sequence key={`s${j}`} from={Math.round(Number(x.at ?? 0) * FPS)} layout="none"><Audio src={staticFile(`audio/sfx/${x.name}.wav`)} volume={x.volume ?? 0.6} /></Sequence>
          ))}
        </Sequence>
      ))}
      {script.take?.pieces.map((p, i) => <Sequence key={`t${i}`} from={p.start} durationInFrames={p.frames} layout="none"><Audio src={staticFile(script.take!.audio)} trimBefore={p.from} /></Sequence>)}
      {script.music === "drone" ? <Audio src={staticFile("audio/music/drone.wav")} loop volume={(f) => 0.35 * duck(f)} /> : null}
      <Vignette strength={0.3} />
      {/* soft shade behind the captions, so they read on any background */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent ${(st.capTop / H) * 100 - 9}%, rgba(8,6,14,${st.tall ? 0.45 : 0.6}) ${(st.capTop / H) * 100 + 3}%, rgba(8,6,14,${st.tall ? 0.35 : 0.78}) 100%)` }} />
      {shots.map((s, i) => (s.hud?.length ? <Sequence key={`h${i}`} from={s.start} durationInFrames={s.frames}>{s.hud.map((h, j) => <Hud key={j} cue={h} />)}</Sequence> : null))}
      {shots.map((s, i) => (s.outro ? <Sequence key={`o${i}`} from={s.start + Math.round((s.outro_at ?? 0) * FPS)} durationInFrames={Math.max(1, s.frames - Math.round((s.outro_at ?? 0) * FPS))}><Outro title={s.outro} tall={st.tall} buttonsTop={st.capTop} /></Sequence> : null))}
      {shots.map((s, i) => (s.stamp || s.message ? <Sequence key={`c${i}`} from={s.start} durationInFrames={s.frames}>{s.stamp ? <Stamp text={s.stamp} tall={st.tall} /> : null}{s.message ? <PhoneMessage from={s.message.from} text={s.message.text} at={Number(s.message.at ?? 0) * FPS} tall={st.tall} /> : null}</Sequence> : null))}
      <Captions lines={caps} size={st.tall ? 1.55 : 1.7} box={{ top: st.capTop, height: st.capHeight, side: st.capSide }} maxChars={st.tall ? 22 : 26} />
      <Grain />
    </AbsoluteFill>
  );
};
