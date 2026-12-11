import { ThemedView as View } from "../features/settings/native";
import { useState } from "react";
import { topicGroups } from "../data/topics";
import { toggle, useLibrary } from "../state/library";
import { Button, Field, Page, Txt, back } from "../features/discover/ui";
import TopicChoices from "../features/discover/TopicChoices";
import { searchTopics } from "../features/discover/search";
import { usePreferences } from "../features/settings/Preferences";

export default function Interests() {
  const { library, update } = useLibrary();
  const { palette } = usePreferences();
  const [selected, setSelected] = useState(library.interests);
  const [query, setQuery] = useState("");
  const available = searchTopics(query);
  return <Page title="Your interests" subtitle="Choose the subjects you would like to explore.">
    <Field value={query} onChangeText={setQuery} placeholder="Find an interest" accessibilityLabel="Find an interest" style={{ outlineWidth: 0, borderColor: palette.border }} />
    <Txt size={12} line={20} tone={palette.muted}>Your interests guide suggestions. You can always search beyond them.</Txt>
    {topicGroups.map(group => {
      const items = available.filter(topic => topic.group === group);
      return items.length ? <View key={group} style={{ gap: 12, marginTop: 8 }}>
        <Txt size={12} medium tone={palette.muted}>{group}</Txt>
        <TopicChoices topics={items} selected={selected} onSelect={id => setSelected(old => toggle(old, id))} />
      </View> : null;
    })}
    {!available.length && <Txt tone={palette.muted}>No matching interests. You can still search for any subject in Discover.</Txt>}
    <Button onPress={() => { update(old => ({ ...old, interests: selected })); back(); }}>Save interests ({selected.length})</Button>
  </Page>;
}
