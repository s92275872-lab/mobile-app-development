import { ThemedView as View } from "../features/settings/native";
import { useState } from "react";
import { useLibrary } from "../state/library";
import { Button, Field, Page, Tap, Txt, u, back } from "../features/discover/ui";
import { UserAvatar, CameraIcon, useAvatarPicker } from "../features/settings/Avatar";
import { usePreferences } from "../features/settings/Preferences";

export default function Preferences() {
  const { library, update } = useLibrary();
  const [name, setName] = useState(library.displayName);
  const [avatarUri, setAvatarUri] = useState(library.avatarUri);
  const avatar = useAvatarPicker(setAvatarUri);
  const { palette } = usePreferences();
  return <Page title="Edit profile">
    <View style={[u.card, { padding: 24, alignItems: "center", gap: 14 }]}>
      <Tap label="Change avatar" disabled={avatar.busy} onPress={() => { void avatar.choose(); }} style={{ width: 96, height: 96 }}>
        <UserAvatar size={96} uri={avatarUri} />
        <View style={{ position: "absolute", right: 0, bottom: 0, width: 30, height: 30, borderRadius: 15,
          backgroundColor: palette.accent, borderWidth: 3, borderColor: palette.surface, alignItems: "center", justifyContent: "center" }}>
          <CameraIcon color={palette.surface} />
        </View>
      </Tap>
      <Tap label="Change avatar" disabled={avatar.busy} onPress={() => { void avatar.choose(); }} style={{ padding: 8 }}>
        <Txt medium size={13} tone={palette.accent}>{avatar.busy ? "Preparing photo…" : "Change avatar"}</Txt>
      </Tap>
      {avatarUri && <Tap disabled={avatar.busy} onPress={() => setAvatarUri(null)} style={{ padding: 5 }}>
        <Txt size={11} tone={palette.muted}>Use default avatar</Txt>
      </Tap>}
      {!!avatar.error && <Txt size={12} tone={palette.muted} accessibilityRole="alert">{avatar.error}</Txt>}
    </View>
    <View style={[u.card, { padding: 20, gap: 14 }]}>
      <Txt medium>Display name</Txt>
      <Field value={name} maxLength={32} onChangeText={setName} placeholder="Your name" style={{ outlineWidth: 0 }} />
    </View>
    <Button disabled={!name.trim() || avatar.busy} onPress={() => {
      update(old => ({ ...old, displayName: name.trim(), avatarUri })); back();
    }}>Save changes</Button>
  </Page>;
}
