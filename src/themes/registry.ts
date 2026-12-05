import type { CSSProperties } from "react";
import type { ThemeConfig, ThemeId } from "./types";
import { classicGold } from "./classic-gold/config";
import { omaniHeritage } from "./omani-heritage/config";
import { royalNight } from "./royal-night/config";

// To add a theme: copy a theme folder, change its values, and register it here.
export const themes: Record<ThemeId, ThemeConfig> = {
  "classic-gold": classicGold,
  "omani-heritage": omaniHeritage,
  "royal-night": royalNight,
};

export const DEFAULT_THEME: ThemeId = "classic-gold";

export function getTheme(id: string): ThemeConfig {
  return themes[id as ThemeId] ?? themes[DEFAULT_THEME];
}

/** The theme as CSS custom properties. Every invite component reads only these. */
export function themeStyle(theme: ThemeConfig): CSSProperties {
  const c = theme.colors;
  const o = theme.opening;
  return {
    "--t-bg": c.bg,
    "--t-surface": c.surface,
    "--t-text": c.text,
    "--t-muted": c.muted,
    "--t-accent": c.accent,
    "--t-accent-strong": c.accentStrong,
    "--t-on-accent": c.onAccent,
    "--t-line": c.line,
    "--t-name-weight": String(theme.layout.nameWeight),
    "--env-paper": o.paper,
    "--env-paper-shade": o.paperShade,
    "--env-paper-edge": o.paperEdge,
    "--env-liner": o.liner,
    "--env-liner-ink": o.linerInk,
    "--env-seal": o.seal,
    "--env-seal-ink": o.sealInk,
  } as CSSProperties;
}

export function themeFontClasses(theme: ThemeConfig): string {
  return `${theme.fonts.arabic.variable} ${theme.fonts.latin.variable}`;
}
