import { router } from "expo-router";
import { Page } from "../features/discover/ui";
import { useLibrary } from "../state/library";
import { SettingsGroup, SettingsRow } from "../features/settings/SettingsRows";

export default function Settings() {
  const { library } = useLibrary();
  return <Page title="Settings" subtitle="Make Beyond yours">
    <SettingsGroup title="Profile details">
      <SettingsRow icon="profile" label="Edit profile" value={library.displayName} translateValue={false} onPress={() => router.push("/preferences")} last />
    </SettingsGroup>
    <SettingsGroup title="Personalize">
      <SettingsRow icon="language" label="Language" value={library.uiLanguage === "zh" ? "简体中文" : "English"} onPress={() => router.push({ pathname: "/settings/[section]", params: { section: "language" } })} />
      <SettingsRow icon="appearance" label="Appearance" value={library.appearance === "system" ? "System" : library.appearance === "dark" ? "Dark" : "Light"} onPress={() => router.push({ pathname: "/settings/[section]", params: { section: "appearance" } })} />
      <SettingsRow icon="reading" label="Reading preferences" value={library.readingScale > 1 ? "Large" : "Standard"} onPress={() => router.push({ pathname: "/settings/[section]", params: { section: "reading" } })} />
      <SettingsRow icon="interests" label="Interests" onPress={() => router.push("/interests")} last />
    </SettingsGroup>
    <SettingsGroup title="Device & support">
      <SettingsRow icon="data" label="Data & privacy" onPress={() => router.push({ pathname: "/settings/[section]", params: { section: "data" } })} />
      <SettingsRow icon="help" label="Help & about" onPress={() => router.push({ pathname: "/settings/[section]", params: { section: "about" } })} last />
    </SettingsGroup>
  </Page>;
}
