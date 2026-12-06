import React from "react";
import { Composition } from "remotion";
import { catalog, FPS, H, HOLD, W } from "./catalog";

export const RemotionRoot: React.FC = () => (
  <>
    {catalog.map((item) => (
      <Composition
        key={item.id}
        id={item.id}
        component={item.component}
        durationInFrames={item.steps * HOLD}
        fps={FPS}
        width={W}
        height={H}
      />
    ))}
  </>
);
