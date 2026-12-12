import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import { StatusBar } from "expo-status-bar";
import { CardsProvider } from "../state/cards";
import { LibraryProvider, useLibrary } from "../state/library";
import { Txt } from "../features/discover/ui";
import ReadingTime from "../features/learning/ReadingTime";
import { CardTransitionProvider } from "../features/navigation/CardTransition";
import { PreferencesProvider, usePreferences } from "../features/settings/Preferences";

const instantScreens = new Set([
  "article/[id]",
  "course/[id]",
  "lesson/[course]/[index]",
  "history",
  "saved",
]);

function Routes() {
  const { storageFailed } = useLibrary();
  const { dark, palette } = usePreferences();
  return (
    <>
      <ReadingTime />
      <StatusBar style={dark ? "light" : "dark"} />
      <Stack
        screenOptions={({ route }) => ({
          headerShown: false,
          animation: instantScreens.has(route.name) ? "none" : "slide_from_right",
          presentation: ["article/[id]", "course/[id]", "lesson/[course]/[index]"].includes(route.name) ? "transparentModal" : "card",
          contentStyle: { backgroundColor: ["article/[id]", "course/[id]", "lesson/[course]/[index]"].includes(route.name) ? "transparent" : palette.bg },
        })}
      />
      {storageFailed && (
        <Txt accessibilityRole="alert">
          Device storage is unavailable. Changes will last for this session.
        </Txt>
      )}
    </>
  );
}
export default function Layout() {
  const [loaded, error] = useFonts({
    Inter: require("@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf"),
    InterMedium: require("@expo-google-fonts/inter/500Medium/Inter_500Medium.ttf"),
    Newsreader: require("@expo-google-fonts/newsreader/400Regular/Newsreader_400Regular.ttf"),
    NewsreaderMedium: require("@expo-google-fonts/newsreader/500Medium/Newsreader_500Medium.ttf"),
  });
  if (error) throw error;
  if (!loaded) return null;
  return (
    <LibraryProvider>
      <PreferencesProvider><CardTransitionProvider><CardsProvider><Routes /></CardsProvider></CardTransitionProvider></PreferencesProvider>
    </LibraryProvider>
  );
}
