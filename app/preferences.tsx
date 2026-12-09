import { useState } from "react";
import { Switch, View } from "react-native";
import { useLibrary } from "../state/library";
import {
  Button,
  Choices,
  Field,
  Page,
  Txt,
  u,
  theme,
  back,
} from "../features/discover/ui";
export default function Preferences() {
  const { library, update } = useLibrary(),
    [name, setName] = useState(library.displayName),
    [companion, setCompanion] = useState(library.companion),
    [size, setSize] = useState(library.readingScale > 1 ? "Large" : "Standard");
  return (
    <Page title="Preferences">
      <View style={[u.card, u.pad]}>
        <Txt medium>Display name</Txt>
        <Field
          value={name}
          maxLength={32}
          onChangeText={setName}
          placeholder="Your name"
        />
      </View>
      <View style={[u.card, u.pad]}>
        <Txt medium>Reading text size</Txt>
        <Choices
          items={["Standard", "Large"]}
          active={size}
          onChange={setSize}
        />
      </View>
      <View style={[u.card, u.pad]}>
        <View style={u.between}>
          <Txt medium>Request reflections by default</Txt>
          <Switch
            accessibilityLabel="Request reflections by default"
            value={companion}
            onValueChange={setCompanion}
            trackColor={{ true: theme.accent }}
          />
        </View>
        <Txt tone={theme.muted} size={12}>
          You can change this for each entry.
        </Txt>
      </View>
      <View style={[u.card, u.pad]}>
        <Txt medium>Privacy and storage</Txt>
        <Txt tone={theme.muted}>
          Your preferences, progress, entries, and conversations are stored on
          this device. Clearing app data removes them.
        </Txt>
      </View>
      <Button
        disabled={!name.trim()}
        onPress={() => {
          update((old) => ({
            ...old,
            displayName: name.trim(),
            companion,
            readingScale: size === "Standard" ? 1 : 1.2,
          }));
          back();
        }}
      >
        Save preferences
      </Button>
    </Page>
  );
}
