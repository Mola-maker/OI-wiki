import { Config } from '@remotion/cli/config';

// Headless Chromium in CI has no GPU. SwiftShader still runs the Three.js path.
// swangle = ANGLE on top of SwiftShader. Plain `swiftshader` did not create a WebGL2 context here.
Config.setChromiumOpenGlRenderer('swangle');
Config.setOverwriteOutput(true);
Config.setVideoImageFormat('jpeg');
Config.setConcurrency(1);
