import { Composition } from "remotion";
import { WALKS } from "./catalog";
import { WalkFilm } from "./scene/WalkFilm";
import { FPS, STEP_FRAMES } from "./theme";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {WALKS.map((walk) => (
        <Composition
          key={walk.id}
          id={walk.id}
          component={WalkFilm}
          durationInFrames={Math.max(1, walk.steps.length * STEP_FRAMES)}
          fps={FPS}
          width={1280}
          height={720}
          defaultProps={{ walkId: walk.id }}
        />
      ))}
    </>
  );
};
