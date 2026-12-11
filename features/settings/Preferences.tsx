import { createContext, useContext, type PropsWithChildren } from "react";
import { useColorScheme } from "react-native";
import { useLibrary } from "../../state/library";
import { darkPalette, lightPalette } from "./palette";
import { translateText } from "./translations";

const Context = createContext({ dark: false, language: "en" as "en" | "zh", locale: "en-US", palette: lightPalette, t: (value: string) => value });
export function PreferencesProvider({ children }: PropsWithChildren) {
  const { library } = useLibrary();
  const system = useColorScheme();
  const dark = library.appearance === "dark" || library.appearance === "system" && system === "dark";
  const language = library.uiLanguage;
  return <Context.Provider value={{ dark, language, locale: language === "zh" ? "zh-CN" : "en-US",
    palette: dark ? darkPalette : lightPalette, t: (value) => translateText(value, language) }}>{children}</Context.Provider>;
}
export function usePreferences() { return useContext(Context); }
