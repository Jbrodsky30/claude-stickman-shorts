import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { Glow, Grain, LightRays, TimerCard } from "../kit/Atmos";
import { Cam, Captions, type CapLine, Vignette } from "../kit/Overlays";
import { lerpPose, type Pose, STAND, Stick, StickDefs, walkTo } from "../kit/Stick";
import { MILO, VILLAGERS } from "../cast/cast";
import { hallTorches, TorchHall, Village } from "../sets/Village";
import { textCaptions } from "../templates/Starter";

/** 6 second style test: layered village at golden hour, then a dark torch hall with a glow-up. Wide and tall. */
export const STYLE_TEST_TOTAL = 180;
const CUT = 95;

const useLayout = () => {
  const { width: W, height: H } = useVideoConfig();
  const tall = H > W;
  const ground = H * (tall ? 0.7 : 0.8);
  const scale = (Math.min(W, H) * 0.3) / 680 * (tall ? 1.25 : 1);
  return { W, H, tall, ground, scale };
};

const idle = (frame: number, i: number): Pose => ({
  ...STAND,
  armF: [0.38 + 0.05 * Math.sin(frame / 18 + i), 0.12],
  armB: [-0.38, 0.12],
  headTilt: 0.05 * Math.sin(frame / 25 + i * 2),
});

const VillageShot: React.FC = () => {
  const frame = useCurrentFrame();
  const { W, H, tall, ground, scale } = useLayout();
  const u = Math.min(W, H) / 1080;
  const camX = interpolate(frame, [0, CUT], [0, 160 * u]);
  const spots = tall ? [0.12, 0.3, 0.72, 0.9] : [0.1, 0.22, 0.36, 0.68, 0.84];
  const x0 = -W * 0.05;
  const total = W * 0.52 - x0;
  const dist = interpolate(frame, [0, 70], [0, total], { extrapolateRight: "clamp" });
  const w = walkTo(x0, 1, dist, total, { scale, amp: 0.8 });
  return (
    <Cam dur={CUT} to={1.04} origin="50% 70%">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <StickDefs />
        <Village width={W} height={H} ground={ground} camX={camX} />
        {spots.map((p, i) => (
          <Stick key={i} x={W * p - camX * 0.9} floor={ground + 40 * u} scale={scale * 0.72} look={VILLAGERS[i % VILLAGERS.length]} facing={p < 0.5 ? 1 : -1} pose={idle(frame, i)} />
        ))}
        <Stick x={w.x} floor={ground + 60 * u} scale={scale * 0.8} look={MILO} pose={w.pose} />
      </svg>
    </Cam>
  );
};

const HallShot: React.FC = () => {
  const frame = useCurrentFrame();
  const { W, H, ground, scale } = useLayout();
  const u = Math.min(W, H) / 1080;
  const power = interpolate(frame, [15, 45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const mx = W * 0.62;
  const chestY = ground - 300 * scale;
  const raise: Pose = { ...STAND, armF: [2.3, 0.4], armB: [-0.5, 0.3], headTilt: -0.12 };
  const pose = lerpPose(idle(frame, 0), raise, power);
  const surprised = { ...MILO, mouth: power > 0.3 ? ("open" as const) : MILO.mouth, brows: power > 0.3 ? 1 : 0 };
  return (
    <Cam dur={STYLE_TEST_TOTAL - CUT} from={1.02} to={1.1} origin="62% 60%" shake={power > 0.95 && frame < 60 ? 10 : 0}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <StickDefs />
        <TorchHall width={W} height={H} ground={ground} frame={frame} />
        {hallTorches(W, H).map(([x, y], i) => (
          <Glow key={i} id={`tg${i}`} x={x} y={y} r={170 * u * (1 + 0.05 * Math.sin(frame / 3 + i))} color="#ff9a3c" strength={0.45} />
        ))}
        <Glow id="mg" x={mx} y={chestY} r={420 * u * power} color="#ffd66b" strength={0.75 * power} />
        <LightRays x={mx} y={chestY} len={520 * u * power} color="#ffe08a" t={frame / 30} opacity={power} count={11} />
        <ellipse cx={mx} cy={ground + 8 * u} rx={90 * u} ry={14 * u} fill="#000" opacity={0.35} />
        <Stick x={mx} floor={ground + 10 * u} scale={scale} look={surprised} facing={-1} pose={pose} />
      </svg>
    </Cam>
  );
};

export const StyleTest: React.FC = () => {
  const caps: CapLine[] = [
    { start: 8, end: CUT, words: textCaptions("The village went quiet at sunset."), yellow: [] },
    { start: CUT + 10, end: STYLE_TEST_TOTAL, words: textCaptions("Then the light found Milo."), yellow: ["MILO"] },
  ];
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Sequence durationInFrames={CUT}>
        <VillageShot />
      </Sequence>
      <Sequence from={CUT}>
        <HallShot />
        <TimerCard label="TORCH TIME" from={10} accent="#ff8a5c" />
      </Sequence>
      <Vignette strength={0.45} />
      <Captions lines={caps} lowFrom={0} size={1.5} />
      <Grain />
    </AbsoluteFill>
  );
};
