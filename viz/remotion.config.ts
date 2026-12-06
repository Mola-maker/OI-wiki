import {Config} from "@remotion/cli/config";

Config.setChromiumOpenGlRenderer("swangle");
Config.setConcurrency(1);
Config.setPublicDir("./public");

Config.overrideWebpackConfig((current) => {
  current.module?.rules?.push({
    test: /\.gltf$/,
    type: "json",
  });
  return current;
});
