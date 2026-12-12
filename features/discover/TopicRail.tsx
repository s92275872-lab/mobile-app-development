import { router } from "expo-router";
import { ScrollView } from "react-native";
import { topics, getTopic } from "../../data/topics";
import { useLibrary } from "../../state/library";
import { usePreferences } from "../settings/Preferences";
import { ThemedView as View } from "../settings/native";
import { Tap, Txt, u } from "./ui";

export default function TopicRail() {
  const { library } = useLibrary();
  const { palette } = usePreferences();
  const ids = [...new Set([...library.interests, ...topics.map(topic => topic.id)])].slice(0, 8);
  return <View style={{ marginBottom: 22, gap: 7 }}>
    <View style={u.between}>
      <Txt size={12} medium tone={palette.muted}>Explore topics</Txt>
      <Tap label="All topics" onPress={() => router.push("/collection")} style={{ paddingVertical: 8, paddingLeft: 12 }}>
        <Txt size={12} medium tone={palette.accent}>All topics</Txt>
      </Tap>
    </View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 9, paddingBottom: 2 }}>
      {ids.map(id => <Tap key={id} label={getTopic(id)?.name ?? id} onPress={() => router.push({ pathname: "/collection", params: { topic: id } })}
        style={{ minHeight: 38, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, backgroundColor: palette.card, borderWidth: 1, borderColor: palette.border }}>
        <Txt size={12} tone={palette.accent}>{getTopic(id)?.shortName ?? id}</Txt>
      </Tap>)}
    </ScrollView>
  </View>;
}
