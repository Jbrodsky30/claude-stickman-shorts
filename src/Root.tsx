import { Composition } from "remotion";
import { Starter, STARTER_TOTAL, starterMetadata } from "./templates/Starter";
import { MiloTest, MILO_TEST_TOTAL, miloTestMetadata } from "./test/MiloTest";

/** Register every episode here. Use the format prop so one episode renders wide and tall. */
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="MiloTest-Wide" component={MiloTest} durationInFrames={MILO_TEST_TOTAL} fps={30} width={1920} height={1080} defaultProps={{ format: "horizontal" as const }} calculateMetadata={miloTestMetadata} />
    <Composition id="MiloTest-Tall" component={MiloTest} durationInFrames={MILO_TEST_TOTAL} fps={30} width={1080} height={1920} defaultProps={{ format: "vertical" as const }} calculateMetadata={miloTestMetadata} />
    {/* Format-agnostic starter: --props='{"format":"horizontal"}' or "square" */}
    <Composition id="Starter" component={Starter} durationInFrames={STARTER_TOTAL} fps={30} width={1080} height={1920} defaultProps={{ format: "vertical" as const }} calculateMetadata={starterMetadata} />
  </>
);
