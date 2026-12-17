import React from "react";
import { AbsoluteFill, type CalculateMetadataFunction, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MILO } from "../cast/cast";
import { Cam, Captions, type CapLine, Vignette } from "../kit/Overlays";
import { lerpPose, type Pose, STAND, Stick, StickDefs, walkTo } from "../kit/Stick";
import { C } from "../kit/style";
import { type Format, textCaptions } from "../templates/Starter";

/**
 * 5 second engine test: placeholder Milo walks in, stops and waves.
 * Same code renders wide (YouTube 16:9) and tall (TikTok / Reels 9:16).
 */
export const MILO_TEST_TOTAL = 150; // 5 s at 30 fps

const SIZES: Record<Format, [number, number]> = { vertical: [1080, 1920], horizontal: [1920, 1080], square: [1080, 1080] };
export const miloTestMetadata: CalculateMetadataFunction<{ format: Format }> = ({ props }) => {
  const [width, height] = SIZES[props.format];
  return { width, height };
};

const STOP = 75; // frame Milo arrives

export const MiloTest: React.FC<{ format: Format }> = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const scale = Math.min(width / 900, height / 1100); // fits every aspect ratio
  const floor = height * 0.7;
  const x0 = width * 0.12;
  const total = width * 0.5 - x0; // walk to the centre
  const dist = interpolate(frame, [0, STOP], [0, total], { extrapolateRight: "clamp" });
  const w = walkTo(x0, 1, dist, total, { scale });

  // After stopping: raise the front arm and wave.
  const wave: Pose = { ...STAND, armF: [2.1, 0.55 + 0.35 * Math.sin((frame - STOP) / 4)], headTilt: -0.08 };
  const blend = interpolate(frame, [STOP, STOP + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pose = frame < STOP ? w.pose : lerpPose(w.pose, wave, blend);

  const caps: CapLine[] = [
    { start: 10, end: 80, words: textCaptions("This is Milo."), yellow: ["MILO"] },
    { start: 85, end: MILO_TEST_TOTAL, words: textCaptions("Placeholder engine test."), yellow: ["TEST"] },
  ];

  return (
    <AbsoluteFill style={{ background: C.sky }}>
      <Cam dur={MILO_TEST_TOTAL} to={1.05} origin="50% 60%">
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
          <StickDefs />
          <rect x={0} y={floor} width={width} height={height - floor} fill={C.ground} />
          <rect x={0} y={floor} width={width} height={14} fill={C.groundDark} />
          <Stick x={w.x} floor={floor} scale={scale} look={MILO} pose={pose} />
        </svg>
      </Cam>
      <Vignette strength={0.25} />
      <Captions lines={caps} />
    </AbsoluteFill>
  );
};
