import { ScrollView } from "react-native";
import { topics, getTopic } from "../../data/topics";
import { useLibrary } from "../../state/library";
import { usePreferences } from "../settings/Preferences";
import { ThemedView as View } from "../settings/native";
import { Button, Tap, Txt, u } from "./ui";

export default function TopicRail({ selected, canApply, onToggle, onBrowse, onApply }: {
  selected: readonly string[];
  canApply: boolean;
  onToggle: (id: string) => void;
  onBrowse: () => void;
  onApply: () => void;
}) {
  const { library } = useLibrary();
  const { palette } = usePreferences();
  const quickTopics = [...new Set([...library.interests, ...topics.map(topic => topic.id)])].slice(0, 8);
  const ids = [...new Set([...quickTopics, ...selected])];
  return <View style={{ marginBottom: 22, gap: 7 }}>
    <View style={u.between}>
      <Txt size={12} medium tone={palette.muted}>Explore topics</Txt>
      <Tap label="All topics" onPress={onBrowse} style={{ paddingVertical: 8, paddingLeft: 12 }}>
        <Txt size={12} medium tone={palette.accent}>All topics</Txt>
      </Tap>
    </View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 9, paddingBottom: 2 }}>
      {ids.map(id => <Tap key={id} selected={selected.includes(id)} label={getTopic(id)?.name ?? id} onPress={() => onToggle(id)}
        style={{ minHeight: 38, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12,
          backgroundColor: palette.card, borderWidth: 1, borderColor: selected.includes(id) ? palette.accent : palette.border }}>
        <Txt size={12} medium={selected.includes(id)} tone={palette.accent}>{getTopic(id)?.shortName ?? id}</Txt>
      </Tap>)}
    </ScrollView>
    <View style={{ alignSelf: "flex-end", marginTop: 4 }}>
      <Button disabled={!canApply} onPress={onApply}>Apply topics</Button>
    </View>
  </View>;
}
