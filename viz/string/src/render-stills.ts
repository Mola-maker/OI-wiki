import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { walkthroughs } from "./algorithms/index";
import { FRAMES_PER_STEP } from "./engine/timing";

mkdirSync("out", { recursive: true });
for (const walk of walkthroughs) {
  const frame = Math.max(0, walk.steps.length * FRAMES_PER_STEP - 8);
  const result = spawnSync(
    "npx",
    ["remotion", "still", "src/index.ts", walk.id, `out/${walk.id}.png`, `--frame=${frame}`],
    { stdio: "inherit" },
  );
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}
