import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadMono } from "@remotion/google-fonts/GeistMono";

// Same tokens as the Hushh app and the kit.
export const C = {
  ink: "#0a0a0a",
  paper: "#f4f2ed",
  fog: "#e3dedb",
  graphite: "#6b6b6b",
  signal: "#00a676",
  amber: "#e8b54a",
  white: "#ffffff",
  line: "rgba(10,10,10,0.09)",
};

const sans = loadSans("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["latin"] });
const mono = loadMono("normal", { weights: ["400", "500", "600"], subsets: ["latin"] });

export const FONT = sans.fontFamily;
export const MONO = mono.fontFamily;

export const FPS = 30;
export const s = (seconds: number) => Math.round(seconds * FPS);
