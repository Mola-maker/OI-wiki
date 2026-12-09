import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { walkthroughs } from "./algorithms/index";
import { walkthroughToSvg } from "./engine/svg";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "previews");
mkdirSync(root, { recursive: true });
for (const walk of walkthroughs) {
  const last = walk.steps.length - 1;
  writeFileSync(join(root, `${walk.id}.svg`), walkthroughToSvg(walk, last), "utf8");
}
console.log(`wrote ${walkthroughs.length} svg previews to ${root}`);
