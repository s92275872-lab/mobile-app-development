import InterestMap from "../../features/profile/InterestMap";
import { ThemedView as View } from "../../features/settings/native";
import { router } from "expo-router";
import { UserAvatar, CameraIcon, useAvatarPicker } from "../../features/settings/Avatar";
import { useLibrary } from "../../state/library";
import { Page, Tap, Txt, u } from "../../features/discover/ui";
import { usePreferences } from "../../features/settings/Preferences";
import { SettingsGroup, SettingsRow, SettingsIcon } from "../../features/settings/SettingsRows";

export default function Profile() {
  const { library, update } = useLibrary();
  const { palette } = usePreferences();
  const avatar = useAvatarPicker(uri => update(old => ({ ...old, avatarUri: uri })));
  return <Page tab title="Profile" subtitle="Personal space" right={
    <Tap label="Settings" onPress={() => router.push("/settings")} style={{ padding: 11, borderRadius: 14, backgroundColor: palette.card }}>
      <SettingsIcon name="settings" />
    </Tap>
  }>
    <View style={[u.card, { padding: 20, gap: 24 }]}>
      <View style={[u.row, { gap: 14 }]}>
        <Tap label="Change avatar" disabled={avatar.busy} onPress={() => { void avatar.choose(); }} style={{ width: 66, height: 66, justifyContent: "center" }}>
          <UserAvatar />
          <View style={{ position: "absolute", right: 0, bottom: 0, width: 25, height: 25, borderRadius: 13,
            backgroundColor: palette.accent, borderWidth: 2, borderColor: palette.surface, alignItems: "center", justifyContent: "center" }}>
            <CameraIcon color={palette.surface} />
          </View>
        </Tap>
        <View style={{ flex: 1, gap: 6 }}>
          <Txt serif size={26} translate={false}>{library.displayName}</Txt>
          <Txt size={11} tone={palette.muted}>{new Set(library.reads.map(entry => entry.id)).size >= 5 ? "Explorer · Pathfinder" : "Explorer · New arrival"}</Txt>
        </View>
        <Tap label="Edit profile" onPress={() => router.push("/preferences")} style={{ padding: 7 }}><Txt size={12} tone={palette.accent}>Edit</Txt></Tap>
      </View>
      {!!avatar.error && <Txt size={12} tone={palette.muted} accessibilityRole="alert">{avatar.error}</Txt>}
      {avatar.busy && <Txt size={12} tone={palette.muted} accessibilityLiveRegion="polite">Preparing photo…</Txt>}
      <View style={u.row}>
        {[[Object.keys(library.progress).length, "Courses"], [Math.floor(library.readingSeconds / 60), "Minutes read"], [library.thoughts.length, "Entries"]].map(([count, label], i) =>
          <View key={label} style={{ flex: 1, alignItems: "center", gap: 6, borderLeftWidth: i ? 0.5 : 0, borderLeftColor: palette.border }}>
            <Txt serif size={27}>{count}</Txt><Txt size={10} tone={palette.muted}>{label}</Txt>
          </View>)}
      </View>
    </View>
    <InterestMap />
    <SettingsGroup title="My library">
      <SettingsRow icon="bookmark" label="My Favorites" onPress={() => router.push("/saved")} />
      <SettingsRow icon="history" label="Learning History" onPress={() => router.push("/history")} />
      <SettingsRow icon="notes" label="Journal" onPress={() => router.push("/notes")} last />
    </SettingsGroup>
  </Page>;
}
