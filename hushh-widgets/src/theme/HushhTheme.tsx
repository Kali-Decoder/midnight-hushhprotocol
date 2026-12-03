import {createContext, useContext, useLayoutEffect, type CSSProperties, type ReactNode} from "react";
import {injectKitStyles} from "./styles";

export type ThemeMode = "light" | "dark" | "auto";
export type ThemeRadius = "pill" | "round" | "sharp";

export interface HushhThemeConfig {
  /** Light, dark, or follow the OS. Default `light`. */
  mode?: ThemeMode;
  /** Accent used for focus rings, progress and highlights. Default Hushh signal green. */
  accent?: string;
  /** Corner style. `pill` matches the Hushh app. Default `pill`. */
  radius?: ThemeRadius;
  /** Token symbol shown next to amounts. Default `NIGHT`. */
  symbol?: string;
}

const defaults: Required<Omit<HushhThemeConfig, "accent">> & {accent?: string} = {
  mode: "light",
  radius: "pill",
  symbol: "NIGHT",
};

const ThemeContext = createContext<typeof defaults>(defaults);

/** Current theme settings for widgets inside a `<HushhTheme>`. */
export function useHushhTheme() {
  return useContext(ThemeContext);
}

const useIsoLayoutEffect = typeof window === "undefined" ? () => {} : useLayoutEffect;

/**
 * Scopes the kit's styles and tokens. Wrap one widget or a whole app.
 * Nested themes override their parent.
 */
export function HushhTheme({
  children,
  className = "",
  style,
  ...config
}: HushhThemeConfig & {children: ReactNode; className?: string; style?: CSSProperties}) {
  const parent = useContext(ThemeContext);
  const value = {
    mode: config.mode ?? parent.mode,
    radius: config.radius ?? parent.radius,
    symbol: config.symbol ?? parent.symbol,
    accent: config.accent ?? parent.accent,
  };

  useIsoLayoutEffect(() => injectKitStyles(), []);

  const vars = value.accent ? ({"--hk-accent": value.accent} as CSSProperties) : undefined;

  return (
    <ThemeContext.Provider value={value}>
      <div
        className={`hk-root ${className}`.trim()}
        data-hk-mode={value.mode}
        data-hk-radius={value.radius}
        style={{...vars, ...style}}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}
