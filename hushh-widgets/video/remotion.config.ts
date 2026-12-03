/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import path from "node:path";
import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

// The video renders the real kit from ../src. Point React (and qrcode) at this
// project's copies so the kit and Remotion share one React instance.
const local = (m: string) => path.resolve(process.cwd(), "node_modules", m);
Config.overrideWebpackConfig((config) => ({
  ...config,
  resolve: {
    ...config.resolve,
    alias: {
      ...(config.resolve?.alias as Record<string, string> | undefined),
      react: local("react"),
      "react-dom": local("react-dom"),
      qrcode: local("qrcode"),
    },
  },
}));
