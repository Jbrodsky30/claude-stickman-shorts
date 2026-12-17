import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, type CalculateMetadataFunction, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { lookFor, SIZE } from "../cast/cast";
import { Goat } from "../kit/Goat";
import { Cave, Home } from "../sets/Rooms";
import { BackEnd, Ward } from "../sets/Staff";
import { Glow, Grain, LightRays, TimerCard } from "../kit/Atmos";
import { mixDuck } from "./mixDuck";
import { Cam, Captions, type CapLine, Vignette } from "../kit/Overlays";
import { type Look, lerpPose, type Pose, STAND, Stick, StickDefs, walkTo } from "../kit/Stick";
import { hallTorches, TorchHall, Village } from "../sets/Village";
import { FPS, type LaidShot, layout } from "./layout";
import type { CharacterCue, EpisodeScript, Mood } from "./types";

export type EpisodeFormat = "wide" | "tall";
export interface EpisodeProps { script: EpisodeScript; format: EpisodeFormat; [key: string]: unknown }

export const episodeMetadata: CalculateMetadataFunction<EpisodeProps> = ({ props }) => {
  const [width, height] = props.format === "tall" ? [1080, 1920] : [1920, 1080];
  return { width, height, fps: FPS, durationInFrames: layout(props.script).total };
};

const FACE: Record<Mood, Pick<Look, "mouth" | "brows">> = {
  neutral: { mouth: "flat", brows: 0 },
  happy: { mouth: "smile", brows: 0 },
  sad: { mouth: "frown", brows: 1 },
  angry: { mouth: "frown", brows: -1 },
  worried: { mouth: "flat", brows: 1 },
  surprised: { mouth: "open", brows: 1 },
};

const idle = (frame: number, i: number): Pose => ({
  ...STAND,
  armF: [0.38 + 0.05 * Math.sin(frame / 18 + i), 0.12],
  armB: [-0.38, 0.12],
  headTilt: 0.05 * Math.sin(frame / 25 + i * 2),
});

const useLayoutDims = () => {
  const { width: W, height: H } = useVideoConfig();
  const tall = H > W;
  const u = Math.min(W, H) / 1080;
  const ground = H * (tall ? 0.7 : 0.8);
  const scale = ((Math.min(W, H) * 0.3) / 680) * (tall ? 1.25 : 1) * 0.8;
  return { W, H, tall, u, ground, scale };
};

/** Where a character is and how it stands at a given frame of the shot. */
const place = (c: CharacterCue, i: number, frame: number, W: number, u: number, scale: number) => {
  const s = scale * (c.scale ?? 1) * (SIZE[c.who] ?? 1);
  if (c.action === "walk") {
    const x0 = (c.from ?? 0) * W;
    const x1 = (c.to ?? c.x ?? 0.5) * W;
    const dir: 1 | -1 = x1 >= x0 ? 1 : -1;
    const total = Math.abs(x1 - x0);
    const speed = 320 * u; // px per second
    const dist = Math.min(total, (frame / FPS) * speed);
    const w = walkTo(x0, dir, dist, total, { scale: s, amp: 0.8 });
    const arrived = dist >= total;
    return { x: w.x, pose: arrived ? idle(frame, i) : w.pose, facing: c.facing ?? dir, s };
  }
  const x = (c.x ?? 0.5) * W;
  const facing: 1 | -1 = c.facing ?? (x < W / 2 ? 1 : -1);
  let pose = idle(frame, i);
  if (c.action === "wave") pose = { ...STAND, armF: [2.1, 0.55 + 0.35 * Math.sin(frame / 4)], headTilt: -0.08 };
  if (c.action === "raise") pose = lerpPose(idle(frame, i), { ...STAND, armF: [2.3, 0.4], armB: [-0.5, 0.3], headTilt: -0.12 }, Math.min(1, frame / 12));
  if (c.action === "point") pose = { ...idle(frame, i), armF: [1.55, 0.05] };
  return { x, pose, facing, s };
};

const ShotView: React.FC<{ shot: LaidShot }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const { W, H, u, ground, scale } = useLayoutDims();
  const progress = interpolate(frame, [0, shot.frames], [0, 1], { extrapolateRight: "clamp" });
  const camX = (shot.camera?.pan ?? 0) * W * 0.15 * progress;
  const floor = ground + 40 * u;
  const speaking = shot.lines.find((l) => frame >= l.start && frame < l.start + l.frames)?.speaker;
  const chars = (shot.characters ?? []).map((c, i) => ({ c, i, ...place(c, i, frame, W, u, scale) }));
  const chest = (who: string) => {
    const ch = chars.find((k) => k.c.who === who);
    return ch ? { x: ch.x - (shot.set === "village" ? camX * 0.9 : 0), y: floor - 330 * ch.s } : { x: W / 2, y: H / 2 };
  };
  return (
    <Cam dur={shot.frames} to={shot.camera?.push ?? 1.04} origin="50% 65%" shake={shot.camera?.shake ?? 0} pan={shot.set === "village" ? [0, 0] : [-(shot.camera?.pan ?? 0) * W * 0.05, 0]}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <StickDefs />
        {shot.set === "village" ? <Village width={W} height={H} ground={ground} camX={camX} /> : null}
        {shot.set === "hall" ? (
          <>
            <TorchHall width={W} height={H} ground={ground} frame={frame} />
            {hallTorches(W, H).map(([x, y], i) => <Glow key={i} id={`tg${i}`} x={x} y={y} r={170 * u * (1 + 0.05 * Math.sin(frame / 3 + i))} color="#ff9a3c" strength={0.45} />)}
          </>
        ) : null}
        {shot.set === "home" ? <Home width={W} height={H} ground={ground} frame={frame} /> : null}
        {shot.set === "cave" ? <Cave width={W} height={H} ground={ground} frame={frame} /> : null}
        {shot.set === "backend" ? <BackEnd width={W} height={H} ground={ground} frame={frame} /> : null}
        {shot.set === "ward" ? <Ward width={W} height={H} ground={ground} frame={frame} /> : null}
        {shot.set === "plain" ? (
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
        ) : null}
        {(shot.effects ?? []).map((e, i) => {
          const p = chest(e.who);
          const k = interpolate(frame, [(e.at ?? 0) * FPS, (e.at ?? 0) * FPS + 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return e.type === "glow" ? (
            <Glow key={`e${i}`} id={`eg${i}`} x={p.x} y={p.y} r={420 * u * k} color={e.color ?? "#ffd66b"} strength={0.75 * k} />
          ) : (
            <LightRays key={`e${i}`} x={p.x} y={p.y} len={520 * u * k} color={e.color ?? "#ffe08a"} t={frame / 30} opacity={k} count={11} />
          );
        })}
        {chars.map(({ c, i, x, pose, facing, s }) => {
          const talking = speaking === c.who;
          if (c.who === "nibs") {
            const dxg = shot.set === "village" ? camX * 0.9 : 0;
            const walking = c.action === "walk" && pose !== undefined && Math.abs(x - (c.to ?? c.x ?? 0.5) * W) > 1;
            const chew = (Math.sin(frame / 3) + 1) / 2;
            return <Goat key={`nibs${i}`} x={x - dxg} floor={floor} scale={s * 2} facing={facing} walking={walking} phase={x / (260 * s * 2)} chew={chew} mouthOpen={talking ? 1 : 0} />;
          }
          const face = FACE[c.mood ?? "neutral"];
          const mouth = talking ? (random(`m${c.who}${Math.floor(frame / 4)}`) > 0.45 ? "open" : face.mouth) : face.mouth;
          const look: Look = { ...lookFor(c.who), ...face, mouth };
          const p = talking ? { ...pose, headTilt: (pose.headTilt ?? 0) + 0.04 * Math.sin(frame / 3) } : pose;
          const dx = shot.set === "village" ? camX * 0.9 : 0;
          return (
            <g key={`${c.who}${i}`}>
              {shot.set === "hall" ? <ellipse cx={x - dx} cy={floor - 30 * u} rx={80 * u * s / scale} ry={12 * u} fill="#000" opacity={0.35} /> : null}
              <Stick x={x - dx} floor={floor} scale={s} look={look} facing={facing} pose={p} />
            </g>
          );
        })}
      </svg>
    </Cam>
  );
};

export const Episode: React.FC<EpisodeProps> = ({ script }) => {
  const { shots } = layout(script);
  const caps: CapLine[] = [];
  const spans: [number, number][] = [];
  for (const s of shots) {
    s.lines.forEach((l, i) => {
      const start = s.start + l.start;
      const next = s.lines[i + 1];
      const end = next ? s.start + next.start : Math.min(s.start + s.frames, start + l.frames + 12);
      caps.push({ start, end, words: l.words, yellow: (l.highlight ?? []).map((w) => w.toUpperCase()) });
      spans.push([start, start + l.frames]);
    });
  }
  const duck = mixDuck(spans);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {shots.map((s, i) => (
        <Sequence key={i} from={s.start} durationInFrames={s.frames}>
          <ShotView shot={s} />
          {s.timer ? <TimerCard label={s.timer.label} from={s.timer.from} accent={s.timer.color ?? "#ff8a5c"} /> : null}
          {s.lines.map((l, j) => (l.audio ? <Sequence key={`a${j}`} from={l.start} layout="none"><Audio src={staticFile(l.audio)} /></Sequence> : null))}
          {(s.sfx ?? []).map((x, j) => (
            <Sequence key={`s${j}`} from={Math.round((x.at ?? 0) * FPS)} layout="none"><Audio src={staticFile(`audio/sfx/${x.name}.wav`)} volume={x.volume ?? 0.6} /></Sequence>
          ))}
        </Sequence>
      ))}
      {script.music === "drone" ? <Audio src={staticFile("audio/music/drone.wav")} loop volume={(f) => 0.35 * duck(f)} /> : null}
      <Vignette strength={0.45} />
      <Captions lines={caps} lowFrom={0} size={1.5} />
      <Grain />
    </AbsoluteFill>
  );
};
