import type { ThemeConfig } from "../types";
import { elMessiri, lora } from "../fonts";
import { Crest, Divider, Pattern } from "./decor";

export const omaniHeritage: ThemeConfig = {
  id: "omani-heritage",
  name: { ar: "التراث العُماني", en: "Omani Heritage" },
  colors: {
    bg: "#F3E7D3",
    surface: "#FBF4E8",
    text: "#3E2A1E",
    muted: "#7B5E48",
    accent: "#A4472D",
    accentStrong: "#8A3A23",
    onAccent: "#FFF8EE",
    line: "#DDC7A6",
  },
  fonts: { arabic: elMessiri, latin: lora },
  opening: {
    style: "envelope",
    paper: "#E9D6B6",
    paperShade: "#DEC7A0",
    paperEdge: "#C9AD80",
    liner: "#6B4A2B",
    linerInk: "#E3B98A",
    seal: "#A4472D",
    sealInk: "#F7E6CC",
  },
  layout: { patternOpacity: 0.16, nameWeight: 600, labelCaps: false },
  decor: { Pattern, Divider, Crest },
};
