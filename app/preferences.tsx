import { useState } from "react";
import { View } from "react-native";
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
