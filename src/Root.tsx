import { Composition } from "remotion";
import { Starter, STARTER_TOTAL, starterMetadata } from "./templates/Starter";
import { MiloTest, MILO_TEST_TOTAL, miloTestMetadata } from "./test/MiloTest";
import { StyleTest, STYLE_TEST_TOTAL } from "./test/StyleTest";
import { Episode, episodeMetadata } from "./episode/Episode";
import { Opening, openingMeta } from "./beat/Opening";
import { OPENING } from "./beat/openingCues";
import { SAMPLE } from "./episode/sample";

/** Register every episode here. Use the format prop so one episode renders wide and tall. */
export const RemotionRoot: React.FC = () => (
  <>
    {/* Voice driven scenes: scripts/beat/make.sh passes { words, env } */}
    <Composition id="Opening" component={Opening} durationInFrames={1400} fps={30} width={1080} height={1920} defaultProps={{ words: OPENING.flatMap((s) => s.say.split(" ")).map((text, i) => ({ text, start: i * 0.3, end: i * 0.3 + 0.28 })) }} calculateMetadata={openingMeta} />
    {/* Scene script renderer: scripts/render-episode.mjs passes { script, format } as input props */}
    <Composition id="Episode" component={Episode} durationInFrames={300} fps={30} width={1920} height={1080} defaultProps={{ script: SAMPLE, format: "wide" as const }} calculateMetadata={episodeMetadata} />
    <Composition id="MiloTest-Wide" component={MiloTest} durationInFrames={MILO_TEST_TOTAL} fps={30} width={1920} height={1080} defaultProps={{ format: "horizontal" as const }} calculateMetadata={miloTestMetadata} />
    <Composition id="MiloTest-Tall" component={MiloTest} durationInFrames={MILO_TEST_TOTAL} fps={30} width={1080} height={1920} defaultProps={{ format: "vertical" as const }} calculateMetadata={miloTestMetadata} />
    <Composition id="StyleTest-Wide" component={StyleTest} durationInFrames={STYLE_TEST_TOTAL} fps={30} width={1920} height={1080} />
    <Composition id="StyleTest-Tall" component={StyleTest} durationInFrames={STYLE_TEST_TOTAL} fps={30} width={1080} height={1920} />
    {/* Format-agnostic starter: --props='{"format":"horizontal"}' or "square" */}
    <Composition id="Starter" component={Starter} durationInFrames={STARTER_TOTAL} fps={30} width={1080} height={1920} defaultProps={{ format: "vertical" as const }} calculateMetadata={starterMetadata} />
  </>
);
