import type { ReactElement } from "react";

export type ThemeId = "classic-gold" | "omani-heritage" | "royal-night";

type FontRef = { variable: string; className: string };

export type ThemeColors = {
  bg: string; // page background
  surface: string; // cards
  text: string;
  muted: string;
  accent: string; // ornaments, headings
  accentStrong: string; // buttons
  onAccent: string; // text on buttons
  line: string; // borders, dividers
};

export type ThemeConfig = {
  id: ThemeId;
  name: { ar: string; en: string };
  colors: ThemeColors;
  fonts: { arabic: FontRef; latin: FontRef };
  /** Opening animation. Only "envelope" exists in Phase 1; add styles here later. */
  opening: {
    style: "envelope";
    paper: string;
    paperShade: string;
    paperEdge: string;
    liner: string;
    linerInk: string;
    seal: string;
    sealInk: string;
  };
  layout: {
    /** Background pattern strength, 0 to 1. */
    patternOpacity: number;
    /** Heading weight for names. */
    nameWeight: 400 | 600 | 700;
    /** Uppercase + letter-spacing for English section labels. */
    labelCaps: boolean;
  };
  decor: {
    /** SVG <pattern> tile. Used for the page background and the envelope liner. */
    Pattern: (p: { id: string; color: string }) => ReactElement;
    /** Ornament between sections. */
    Divider: () => ReactElement;
    /** Ornament placed at the top of the invite, above the names. */
    Crest: () => ReactElement;
  };
};
