import { useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { Linking, Platform, Share } from "react-native";
import Constants from "expo-constants";
import { ThemedView as View } from "../../features/settings/native";
import { useLibrary } from "../../state/library";
import { Button, Empty, Page, Tap, Txt, u } from "../../features/discover/ui";
import { usePreferences } from "../../features/settings/Preferences";
import { SettingsGroup, SettingsIcon, type SettingIcon } from "../../features/settings/SettingsRows";

function Option({ title, selected, icon, onPress }: { title: string; selected: boolean; icon: SettingIcon; onPress: () => void }) {
  const { palette } = usePreferences();
  return <Tap selected={selected} label={title} onPress={onPress} style={[u.row, { padding: 16, minHeight: 64, gap: 14,
    borderBottomWidth: 0.5, borderBottomColor: palette.border }]}>
    <SettingsIcon name={icon} /><Txt medium style={{ flex: 1 }}>{title}</Txt>
    <View style={{ width: 21, height: 21, borderRadius: 11, borderWidth: selected ? 6 : 1.5, borderColor: selected ? palette.accent : palette.border }} />
  </Tap>;
}

export default function SettingDetail() {
  const { section } = useLocalSearchParams<{ section: string }>();
  const { library, update } = useLibrary();
  const { palette, t } = usePreferences();
  const [feedback, setFeedback] = useState("");
  const titles: Record<string, string> = { language: "Language", appearance: "Appearance", reading: "Reading preferences", data: "Data & privacy", about: "Help & about" };
  async function exportBackup() {
    try {
      const json = JSON.stringify({ app: "Beyond", schemaVersion: 1, exportedAt: new Date().toISOString(), data: library }, null, 2);
      if (Platform.OS === "web") {
        const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
        const link = document.createElement("a");
        link.href = url; link.download = `beyond-backup-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(link); link.click(); link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setFeedback("Backup ready");
      } else {
        const result = await Share.share({ title: "Beyond backup", message: json });
        if (result.action === Share.sharedAction) setFeedback("Backup ready");
      }
    } catch { setFeedback("Backup export failed. Please try again."); }
  }
  return <Page title={titles[section] ?? "Settings"}>
    {section === "language" ? <>
      <SettingsGroup title="Choose your interface language">
        <Option title="English" icon="language" selected={library.uiLanguage === "en"} onPress={() => update((old) => ({ ...old, uiLanguage: "en" }))} />
        <Option title="简体中文" icon="language" selected={library.uiLanguage === "zh"} onPress={() => update((old) => ({ ...old, uiLanguage: "zh" }))} />
      </SettingsGroup>
      <Txt size={12} line={20} tone={palette.muted}>Changes apply immediately and are saved on this device.</Txt>
      <View style={[u.card, { padding: 18, gap: 12 }]}>
        <Txt medium>Original content stays original</Txt>
        <Txt size={13} line={22} tone={palette.muted}>This changes menus and controls. Articles, journal entries and chat messages keep their original language.</Txt>
        <Txt medium style={{ marginTop: 4 }}>Article translation</Txt>
        <Txt size={13} line={22} tone={palette.muted}>Article translation is not connected yet. It will be separate from the interface language setting.</Txt>
      </View>
    </> : section === "appearance" ? <>
      <SettingsGroup title="Choose a comfortable appearance">
        {(["light", "dark", "system"] as const).map((mode) => <Option key={mode}
          title={mode === "light" ? "Light" : mode === "dark" ? "Dark" : "System"} icon="appearance"
          selected={library.appearance === mode} onPress={() => update((old) => ({ ...old, appearance: mode }))} />)}
      </SettingsGroup>
      <Txt size={12} line={20} tone={palette.muted}>System follows your device's light or dark preference.</Txt>
      <View style={[u.card, { padding: 20, gap: 14 }]}>
        <Txt size={11} medium tone={palette.accent}>Reading preview</Txt>
        <Txt serif size={29}>A little room to think.</Txt>
        <Txt size={15} line={26} tone={palette.muted}>Take your time. A few quiet lines can open a new perspective.</Txt>
      </View>
    </> : section === "reading" ? <>
      <SettingsGroup title="Reading text size">
        <Option title="Standard" icon="reading" selected={library.readingScale <= 1} onPress={() => update((old) => ({ ...old, readingScale: 1 }))} />
        <Option title="Large" icon="reading" selected={library.readingScale > 1} onPress={() => update((old) => ({ ...old, readingScale: 1.2 }))} />
      </SettingsGroup>
      <Txt size={12} line={20} tone={palette.muted}>Text size applies to article and lesson reading.</Txt>
      <View style={[u.card, { padding: 20, gap: 14 }]}>
        <Txt medium size={11} tone={palette.accent}>Reading preview</Txt>
        <Txt serif size={22 * library.readingScale} line={Math.ceil(32 * library.readingScale)}>A little room to think.</Txt>
        <Txt size={16 * library.readingScale} line={Math.ceil(28 * library.readingScale)}>Take your time. A few quiet lines can open a new perspective.</Txt>
      </View>
    </> : section === "data" ? <>
      <View style={[u.card, { padding: 20, gap: 13 }]}>
        <Txt medium>Saved on this device</Txt>
        <Txt size={13} line={23} tone={palette.muted}>Your journal, conversations, reading history, highlights and settings are stored on this device.</Txt>
        <Txt size={13} line={23} tone={palette.muted}>Cloud sync is not connected. A backup gives you a separate copy of your local data.</Txt>
      </View>
      <SettingsGroup title="Local data">
        {[
          ["Journal entries", library.thoughts.length],
          ["Conversations", library.chat.length + library.thoughts.reduce((sum, entry) => sum + (entry.replies?.length ?? 0), 0)
            + Object.values(library.cardChats).reduce((sum, replies) => sum + replies.length, 0)],
          ["Reading marks", Object.values(library.annotations).reduce((sum, marks) => sum + marks.length, 0)],
        ].map(([label, count]) => <View key={label} style={[u.between, { padding: 17 }]}><Txt>{label}</Txt><Txt medium tone={palette.accent}>{count}</Txt></View>)}
      </SettingsGroup>
      <Button onPress={() => { void exportBackup(); }}>{Platform.OS === "web" ? "Download backup" : "Share backup"}</Button>
      {!!feedback && <Txt accessibilityLiveRegion="polite" size={12} tone={palette.muted}>{feedback}</Txt>}
    </> : section === "about" ? <>
      <View style={[u.card, { padding: 22, gap: 12 }]}>
        <Txt serif size={32}>Beyond</Txt><Txt size={12} tone={palette.accent}>{Constants.expoConfig?.version ?? "1.0.0"}</Txt>
        <Txt size={14} line={23} tone={palette.muted}>A quieter place to read, reflect and keep learning.</Txt>
      </View>
      {[
        ["How do I find past reading?", "Use the calendar in Read. You can select one day or a date range, then sort the results."],
        ["How do reading marks work?", "Tap the pen in an article or lesson, choose Highlight or Underline, then drag across words. Erase and Undo let you revise marks."],
        ["Does saving a journal start an AI chat?", "Saving only saves your journal. Open Chat about this entry when you want to discuss it."],
        ["Is AI Chat connected to a real AI service?", "AI Chat uses DeepSeek for learning questions when the backend is online."],
      ].map(([question, answer]) => <View key={question} style={{ padding: 6, gap: 10 }}>
        <Txt medium>{question}</Txt><Txt size={13} line={23} tone={palette.muted}>{answer}</Txt>
      </View>)}
      <Button secondary onPress={() => { void Linking.openURL("https://github.com/s92275872-lab/mobile-app-development").catch(() => setFeedback(t("Please try again."))); }}>Project repository</Button>
      {!!feedback && <Txt>{feedback}</Txt>}
    </> : <Empty>This setting is unavailable.</Empty>}
  </Page>;
}
