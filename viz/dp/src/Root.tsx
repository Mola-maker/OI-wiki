import type { ReactElement } from "react";
import { Composition } from "remotion";
import { walkthroughs } from "./algorithms";
import { WalkthroughView } from "./engine/Walkthrough";
import { FPS, FRAMES_PER_STEP } from "./engine/timing";

export function RemotionRoot(): ReactElement {
  return (
    <>
      {walkthroughs.map((walk) => (
        <Composition
          key={walk.id}
          id={walk.id}
          component={WalkthroughView}
          durationInFrames={walk.steps.length * FRAMES_PER_STEP}
          fps={FPS}
          width={1280}
          height={720}
          defaultProps={{ data: walk }}
        />
      ))}
    </>
  );
}
