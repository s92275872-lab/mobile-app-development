import { ThemedView as View } from "../settings/native";
import { Tap, Txt } from "./ui";
import { usePreferences } from "../settings/Preferences";
import type { Topic } from "../../data/topics";

export default function TopicChoices({ topics, selected, onSelect, counts }: {
  topics: readonly Topic[]; selected: readonly string[]; onSelect: (id: string) => void; counts?: ReadonlyMap<string, number>;
}) {
  const { palette, language } = usePreferences();
  return <View style={{ gap: 9 }}>
    {Array.from({ length: Math.ceil(topics.length / 2) }, (_, row) => <View key={row} style={{ flexDirection: "row", gap: 9 }}>
      {topics.slice(row * 2, row * 2 + 2).map(topic => {
        const active = selected.includes(topic.id);
        return <Tap key={topic.id} label={topic.name} selected={active} onPress={() => onSelect(topic.id)}
          style={{ flex: 1, minWidth: 0, minHeight: counts ? 64 : 54, paddingHorizontal: 12, paddingVertical: 11, borderRadius: 13,
            borderWidth: 1, borderColor: active ? palette.accent : palette.border, backgroundColor: active ? "#EAE3F5" : palette.card }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flex: 1 }}>
            <View style={{ flex: 1, gap: 5 }}>
              <Txt size={13} line={18} medium tone={active ? palette.accent : palette.ink}>{topic.shortName}</Txt>
              {counts && <Txt size={10} tone={palette.muted} translate={false}>{language === "zh" ? `${counts.get(topic.id) ?? 0} 篇文章` : `${counts.get(topic.id) ?? 0} articles`}</Txt>}
            </View>
            <Txt size={15} tone={active ? palette.accent : palette.muted}>{active ? "●" : "○"}</Txt>
          </View>
        </Tap>;
      })}
      {topics.slice(row * 2, row * 2 + 2).length === 1 && <View style={{ flex: 1 }} />}
    </View>)}
  </View>;
}
