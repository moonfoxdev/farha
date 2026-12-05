import type { ThemeConfig } from "../types";
import { playfair, notoKufi } from "../fonts";
import { Crest, Divider, Pattern } from "./decor";

export const royalNight: ThemeConfig = {
  id: "royal-night",
  name: { ar: "الليلة الملكية", en: "Royal Night" },
  colors: {
    bg: "#0E1A2E",
    surface: "#14263F",
    text: "#F4EBD6",
    muted: "#C9BD9F",
    accent: "#D4AF5A",
    accentStrong: "#D4AF5A",
    onAccent: "#0E1A2E",
    line: "#2C4060",
  },
  fonts: { arabic: notoKufi, latin: playfair },
  opening: {
    style: "envelope",
    paper: "#123F3A",
    paperShade: "#0F5C4D",
    paperEdge: "#0B3530",
    liner: "#0E1A2E",
    linerInk: "#D4AF5A",
    seal: "#D4AF5A",
    sealInk: "#0E1A2E",
  },
  layout: { patternOpacity: 0.22, nameWeight: 600, labelCaps: true },
  decor: { Pattern, Divider, Crest },
};
