export type Appearance = "light" | "dark" | "system";
export type InterfaceLanguage = "en" | "zh";
export const lightPalette = { bg: "#F4F1FA", surface: "#FFFFFF", card: "rgba(255,255,255,.65)", ink: "#342C43", muted: "#70677A", accent: "#7556B5", border: "#E5DCEC" };
export const darkPalette = { bg: "#19151F", surface: "#29232F", card: "#29232F", ink: "#F1EBF7", muted: "#B9AFC4", accent: "#C4A2ED", border: "#44384F" };

const surfaces: Record<string, string> = {
  "#f4f1fa": "#19151F", "white": "#29232F", "#fff": "#29232F", "#ffffff": "#29232F",
  "#eae3f5": "#372C44", "#e6d9f4": "#49345F", "#f4ecfc": "#33273F", "#e6d8f3": "#493A57",
  "#f5f0fa": "#30253C", "#e5daf0": "#463453", "#eee4f8": "#352940", "#dcc9ef": "#523A68",
  "#f6f1fb": "#30253C", "#e7dbf2": "#453250", "#e8ddf3": "#40304D", "#f0eaf6": "#211B29",
  "#ebe1f4": "#49385D", "#fdfbff": "#29232F", "#faf6ff": "#302638", "#e4ddeb": "#55465F",
  "#efeaf8": "#372B45", "#f2eaff": "#291E38", "#ddc4ff": "#4B3169", "#80519f": "#BD92DC",
};
const text: Record<string, string> = {
  "#342c43": "#F1EBF7", "#70677a": "#B9AFC4", "#7556b5": "#C4A2ED", "#513b7d": "#DDC7F4",
  "#65458f": "#E2CCF6", "#76569f": "#D0B1E8", "#7b5ba6": "#CBA8E7", "#8260aa": "#D0AFE9",
  "#8c70af": "#C5A9E0", "#8c70a6": "#C5A9E0", "#9276af": "#C9B0E1", "#9a8ca8": "#B7A7C5",
};
export function surfaceColor<T>(color: T, dark: boolean): T | string {
  if (!dark || typeof color !== "string") return color;
  const key = color.toLowerCase().replace(/\s/g, "");
  if (/^rgba?\(255,255,255[,)]/.test(key) || key === "rgba(250,248,252,0.80)") return darkPalette.surface;
  return surfaces[key] ?? color;
}
export function textColor<T>(color: T, dark: boolean): T | string {
  return dark && typeof color === "string" ? text[color.toLowerCase()] ?? color : color;
}
export function borderColor<T>(color: T, dark: boolean): T | string {
  if (!dark || typeof color !== "string" || color === "transparent") return color;
  const key = color.toLowerCase().replace(/\s/g, "");
  return key === "white" || key === "#fff" || key === "#ffffff" || /^rgba?\(255,255,255[,)]/.test(key)
    || /^#[def][0-9a-f]{5}$/.test(key) ? darkPalette.border : color;
}
