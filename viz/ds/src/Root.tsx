import { Composition } from 'remotion';
import { catalog } from './sim/catalog';
import { FPS, HEIGHT, WIDTH, durationOf } from './types';
import { Walkthrough } from './ui/Walkthrough';

export const RemotionRoot: React.FC = () => (
  <>
    {catalog.map((spec) => (
      <Composition
        key={spec.id}
        id={spec.id}
        component={Walkthrough}
        durationInFrames={Math.max(1, durationOf(spec))}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{ specId: spec.id }}
      />
    ))}
  </>
);
