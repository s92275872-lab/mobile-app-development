import { useState } from "react";
import { View } from "react-native";
import { domains } from "../data/catalog";
import { toggle, useLibrary } from "../state/library";
import {
  Button,
  Page,
  Tap,
  Txt,
  u,
  theme,
  back,
} from "../features/discover/ui";
export default function Interests() {
  const { library, update } = useLibrary(),
    [selected, setSelected] = useState(library.interests);
  return (
    <Page
      title="Your interests"
      subtitle="Choose the subjects you would like to explore."
    >
      {domains.map((d) => (
        <Tap
          key={d.id}
          selected={selected.includes(d.id)}
          onPress={() => setSelected((old) => toggle(old, d.id))}
          style={[
            u.card,
            u.pad,
            { borderColor: selected.includes(d.id) ? theme.accent : "white" },
          ]}
        >
          <View style={u.between}>
            <Txt serif size={22}>
              {d.name}
            </Txt>
            <Txt tone={theme.accent}>{selected.includes(d.id) ? "●" : "○"}</Txt>
          </View>
          <Txt tone={theme.muted}>{d.intro}</Txt>
        </Tap>
      ))}
      <Button
        disabled={!selected.length}
        onPress={() => {
          update((old) => ({ ...old, interests: selected }));
          back();
        }}
      >
        Save interests ({selected.length})
      </Button>
    </Page>
  );
}
