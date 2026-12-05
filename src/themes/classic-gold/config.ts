import type { ThemeConfig } from "../types";
import { amiri, cormorant } from "../fonts";
import { Crest, Divider, Pattern } from "./decor";

export const classicGold: ThemeConfig = {
  id: "classic-gold",
  name: { ar: "الذهبي الكلاسيكي", en: "Classic Gold" },
  colors: {
    bg: "#FBF6EC",
    surface: "#FFFDF8",
    text: "#3B2F22",
    muted: "#7A6A55",
    accent: "#B8893B",
    accentStrong: "#8C6420",
    onAccent: "#FFFFFF",
    line: "#E6D6B8",
  },
  fonts: { arabic: amiri, latin: cormorant },
  opening: {
    style: "envelope",
    paper: "#F4E9D4",
    paperShade: "#EADBBF",
    paperEdge: "#D9C49E",
    liner: "#B8893B",
    linerInk: "#F6E7C4",
    seal: "#9E2B25",
    sealInk: "#F3D9A4",
  },
  layout: { patternOpacity: 0.18, nameWeight: 700, labelCaps: true },
  decor: { Pattern, Divider, Crest },
};
