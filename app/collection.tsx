import { ThemedView as View } from "../features/settings/native";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Keyboard } from "react-native";
import { topics, getTopic } from "../data/topics";
import { discoveryContent } from "../data/discovery";
import { useCards } from "../state/cards";
import { toggle, useLibrary } from "../state/library";
import { Empty, Field, Page, Tap, Txt, u, Button } from "../features/discover/ui";
import { openStory } from "../features/discover/StoryCard";
import { searchContent, searchTopics } from "../features/discover/search";
import TopicChoices from "../features/discover/TopicChoices";
import TopicPicker from "../features/discover/TopicPicker";
import { usePreferences } from "../features/settings/Preferences";
import { SettingsIcon } from "../features/settings/SettingsRows";

export default function Collection() {
  const params = useLocalSearchParams<{ q?: string; topic?: string; browse?: string }>();
  const [q, setQ] = useState(params.q ?? "");
  const [selected, setSelected] = useState<string[]>(params.topic ? [params.topic] : []);
  const [topicsOpen, setTopicsOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const { library } = useLibrary();
  const { cards, refresh } = useCards();
  const content = discoveryContent(cards);
  const counts = new Map(topics.map(topic => [topic.id, content.filter(item => item.topicIds.includes(topic.id)).length]));
  const { palette, language } = usePreferences();
  useEffect(() => {
    setQ(params.q ?? ""); setSelected(params.topic ? [params.topic] : []); setTopicsOpen(false);
  }, [params.q, params.topic, params.browse]);
  const items = searchContent(content, q, selected).sort((a, b) =>
    Number(b.topicIds.some(id => library.interests.includes(id))) - Number(a.topicIds.some(id => library.interests.includes(id))));
  const matching = searchTopics(q);
  const base = q.trim() && matching.length ? matching.slice(0, 6) : topics.slice(0, 6);
  const entryTopic = params.topic ? getTopic(params.topic) : undefined;
  const visible = entryTopic && !base.some(topic => topic.id === entryTopic.id)
    ? [...base.slice(0, 5), entryTopic] : base;
  return <Page title="Explore" subtitle="Follow any question, subject or curiosity." stableScrollbar scrollEnabled={!topicsOpen}
    pullToRefresh={{ refresh, edgeColor: palette.bg }}
    overlay={<TopicPicker open={topicsOpen} selected={selected} counts={counts} resultCount={items.length}
      onSelect={id => setSelected(old => toggle(old, id))} onClear={() => setSelected([])} onClose={() => setTopicsOpen(false)} />}>
    <Field value={q} onChangeText={setQ} placeholder={focused ? "Search any topic or keyword" : ""} accessibilityLabel="Search any topic or keyword"
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} returnKeyType="search" autoCapitalize="none"
      style={{ outlineWidth: 0, borderColor: focused ? "#D5D5DC" : palette.border }} />
    <Txt medium size={13}>Topics</Txt>
    <Txt size={11} line={18} tone={palette.muted}>Search freely, or select one or more topics. Topics never limit what you can type.</Txt>
    <View style={u.between}>
      <Tap selected={!selected.length} onPress={() => setSelected([])} style={{ minHeight: 40, paddingHorizontal: 16, justifyContent: "center", borderRadius: 12,
        backgroundColor: selected.length ? palette.card : "#EAE3F5", borderWidth: 1, borderColor: selected.length ? palette.border : palette.accent }}>
        <Txt size={12} medium tone={palette.accent}>All topics</Txt>
      </Tap>
      {!!selected.length && <Tap onPress={() => setSelected([])} style={{ minHeight: 40, justifyContent: "center", paddingHorizontal: 8 }}>
        <Txt size={11} tone={palette.muted} translate={false}>{language === "zh" ? `已选 ${selected.length} 个 · 清除筛选` : `${selected.length} selected · Clear filters`}</Txt>
      </Tap>}
    </View>
    <View style={{ gap: 5 }}>
      <TopicChoices topics={visible} selected={selected} counts={counts} onSelect={id => setSelected(old => toggle(old, id))} />
      {topics.some(topic => !visible.some(item => item.id === topic.id)) &&
        <Tap label="Show More" onPress={() => { Keyboard.dismiss(); setTopicsOpen(true); }} style={{ alignSelf: "flex-end", minHeight: 40, paddingHorizontal: 5, justifyContent: "center" }}>
          <Txt size={12} medium tone={palette.accent}>Show More</Txt>
        </Tap>}
    </View>
    <View style={[u.between, { marginTop: 12 }]}>
      <Txt serif size={23}>{q.trim() ? "Search results" : "Available to read"}</Txt>
      <Txt size={11} tone={palette.muted} translate={false}>{language === "zh" ? `${items.length} 篇` : `${items.length} articles`}</Txt>
    </View>
    {items.map(item => <Tap key={item.id} label={item.title} onPress={() => openStory(item.id)} expandTo={"/article/" + item.id}
      style={[u.card, u.row, { padding: 12, gap: 13, minHeight: 124, borderRadius: 16 }]}>
      {item.image ? <Image source={item.image} style={{ width: 78, height: 92, borderRadius: 9 }} /> :
        <View style={{ width: 58, height: 70, borderRadius: 10, backgroundColor: "#EAE3F5", alignItems: "center", justifyContent: "center" }}><SettingsIcon name="reading" /></View>}
      <View style={{ flex: 1, gap: 7 }}>
        <Txt size={10} tone={palette.accent}>{getTopic(item.topicIds[0])?.shortName ?? item.topicIds[0]} · {item.minutes} min read</Txt>
        <Txt translate={false} serif size={19} line={23}>{item.title}</Txt>
        <Txt translate={false} size={11} line={18} tone={palette.muted} numberOfLines={2}>{item.summary}</Txt>
      </View>
    </Tap>)}
    {!items.length && <>
      <Empty>{selected.length || matching.length && q.trim() ? "This topic has no matching published content yet." : "No results for this search."}</Empty>
      <Txt size={12} line={21} tone={palette.muted}>Try another keyword or clear your filters. You can explore any subject without choosing an interest first.</Txt>
      <Button secondary onPress={() => { setQ(""); setSelected([]); }}>Reset search</Button>
    </>}
  </Page>;
}
