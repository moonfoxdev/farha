// One Arabic + one Latin Google font per theme, self-hosted by next/font at build time.
// `preload: false`: only the active theme's files are ever downloaded (by CSS), never all six.
import { Amiri, Cormorant_Garamond, El_Messiri, Lora, Noto_Kufi_Arabic, Playfair_Display } from "next/font/google";

export const amiri = Amiri({ subsets: ["arabic"], weight: ["400", "700"], display: "swap", preload: false, variable: "--font-ar" });
export const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "600", "700"], display: "swap", preload: false, variable: "--font-latin" });

export const elMessiri = El_Messiri({ subsets: ["arabic"], display: "swap", preload: false, variable: "--font-ar" });
export const lora = Lora({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-latin" });

export const notoKufi = Noto_Kufi_Arabic({ subsets: ["arabic"], display: "swap", preload: false, variable: "--font-ar" });
export const playfair = Playfair_Display({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-latin" });
