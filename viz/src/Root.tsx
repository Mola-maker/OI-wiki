import {Composition} from "remotion";
import {basicCatalog} from "../basic/films";
import {searchCatalog} from "../search/films";
import {FPS, HEIGHT, WIDTH} from "../shared/frames";

/**
 * Other sections register by appending one catalog here, for example
 * `import {dsCatalog} from "../ds/films"` and spreading it below.
 * Keep section films inside viz/<section>/ so parallel work does not share scene files.
 */
export const RemotionRoot: React.FC = () => (
  <>
    {[...basicCatalog, ...searchCatalog].map((item) => (
      <Composition
        key={item.id}
        id={item.id}
        component={item.component}
        durationInFrames={item.durationInFrames}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    ))}
  </>
);
