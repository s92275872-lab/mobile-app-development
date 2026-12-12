import { useMemo, useState } from "react";
import { router } from "expo-router";
import Svg, { Circle, G, Path, Rect, Text as SvgText } from "react-native-svg";
import { topics } from "../../data/topics";
import { discoveryContent } from "../../data/discovery";
import TopicChoices from "../discover/TopicChoices";
import { courses } from "../../data/explorations";
import { useLibrary } from "../../state/library";
import { useCards } from "../../state/cards";
import { ThemedView as View } from "../settings/native";
import { usePreferences } from "../settings/Preferences";
import { Tap, Txt, u, Button } from "../discover/ui";
import { buildInterestMap, contentTopic, cloudTopics, type InterestContent, type InterestTopic } from "./interestModel";

export default function InterestMap() {
  const { library } = useLibrary();
  const { cards } = useCards();
  const { palette, dark, language, t } = usePreferences();
  const catalog = useMemo<InterestContent[]>(() => [
    ...discoveryContent(cards).map(item => ({ id: item.id, title: item.title, kind: "article" as const, topic: item.topicIds[0], relatedTopics: item.topicIds.slice(1) })),
    ...courses.map(item => ({ id: item.id, title: item.title, kind: "course" as const, topic: contentTopic(undefined, item.domain)! })),
  ], [cards]);
  const map = useMemo(() => buildInterestMap(library, catalog), [catalog, library.interests, library.reads, library.courseReads, library.progress, library.bookmarks]);
  const [selected, setSelected] = useState<InterestTopic | null>(null);
  const [explaining, setExplaining] = useState(false);
  const [allDirections, setAllDirections] = useState(false);
  const visible = cloudTopics(map, selected);
  const active = map.topics.find(topic => topic.id === (selected ?? map.ranked[0].id))!;
  const leaders = map.ranked.filter(topic => topic.score > 0).slice(0, 3);
  const countText = language === "zh"
    ? `读过 ${active.articles} 篇 · 收藏 ${active.favorites} 项 · 学习 ${active.courses} 门课程`
    : `${active.articles} read · ${active.favorites} saved · ${active.courses} courses`;
  return <View style={[u.card, { padding: 18, gap: 16, borderRadius: 22 }]}>
    <View style={[u.between, { alignItems: "flex-start" }]}>
      <View style={{ flex: 1, gap: 6 }}>
        <Txt size={10} medium tone={palette.accent} style={{ letterSpacing: 1.4 }}>A LITTLE MORE YOU</Txt>
        <Txt serif size={26} accessibilityRole="header">Your interest map</Txt>
      </View>
      <Tap label={explaining ? "Hide map explanation" : "How this map works"} selected={explaining} onPress={() => setExplaining(old => !old)}
        style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center", marginRight: -6 }}>
        <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: palette.muted, alignItems: "center", justifyContent: "center" }}>
          <Txt size={12} medium tone={palette.muted}>i</Txt>
        </View>
      </Tap>
    </View>
    <Txt size={12} line={20} tone={palette.muted}>{map.hasData ? "Larger words show your stronger interests." : "A space for the things that draw you in."}</Txt>
    {explaining && <View style={{ padding: 14, borderRadius: 13, backgroundColor: "#EAE3F5", gap: 8 }}>
      <Txt size={12} line={21}>Built from your chosen interests, reading, saved content and courses. Your choices and saves count more than a single visit.</Txt>
      <Txt size={12} line={21}>Revisiting the same content does not enlarge a word. Grey topics are still waiting to be explored. This map does not analyze your journal or chats.</Txt>
    </View>}
    <View style={{ width: "100%", aspectRatio: 360 / 330 }}>
      <Svg width="100%" height="100%" viewBox="0 0 360 330">
        <Circle cx={180} cy={170} r={65} fill={dark ? "#33273F" : "#F0EAF6"} opacity={0.55} />
        {visible.map(topic => {
          const strength = map.maxScore ? topic.score / map.maxScore : 0;
          return <Path key={topic.id} d={`M180 170 Q${180 + (topic.x - 180) * 0.12} ${topic.y + 12} ${topic.x} ${topic.y + 12}`}
            fill="none" stroke={topic.score ? palette.accent : palette.border} strokeWidth={1 + strength * 1.6}
            opacity={topic.score ? 0.26 + strength * 0.3 : 0.8} strokeDasharray={topic.score ? undefined : "3 5"} />;
        })}
        <Circle cx={180} cy={170} r={33} fill={palette.surface} stroke={palette.border} strokeWidth={1.5} />
        <SvgText x={180} y={176} textAnchor="middle" fill={palette.accent} fontFamily="InterMedium" fontSize={15}>{t("You")}</SvgText>
        {visible.map(topic => {
          const chosen = (map.hasData || selected) && active.id === topic.id;
          const strength = map.maxScore ? Math.sqrt(topic.score / map.maxScore) : 0;
          const color = topic.score ? palette.accent : palette.muted;
          return <G key={topic.id} onPress={() => setSelected(topic.id)} accessible accessibilityRole="button"
            accessibilityLabel={`${t(topic.label)}, ${topic.score ? t("Connected interest") : t("Not explored yet")}`}
            accessibilityState={{ selected: !!chosen }}>
            <Rect x={topic.x - 73} y={topic.y - 34} width={146} height={64} fill="transparent" />
            <SvgText x={topic.x} y={topic.y} textAnchor="middle" fill={color} opacity={topic.score || chosen ? 1 : 0.65}
              fontFamily={topic.score || chosen ? "InterMedium" : "Inter"} fontSize={Math.min(17 + strength * 9, 140 / Math.max(1, t(topic.label).length * (language === "zh" ? 1 : 0.57)))}>{t(topic.label)}</SvgText>
            <Circle cx={topic.x} cy={topic.y + 12} r={chosen ? 4 : 2.5} fill={chosen ? palette.accent : palette.border} />
          </G>;
        })}
      </Svg>
    </View>
    <Tap onPress={() => setAllDirections(old => !old)} style={{ minHeight: 40, justifyContent: "center", alignSelf: "flex-start" }}>
      <Txt size={12} medium tone={palette.accent}>{allDirections ? "Hide directions" : "All directions"}</Txt>
    </Tap>
    {allDirections && <TopicChoices topics={topics} selected={selected ? [selected] : [active.id]} onSelect={id => { setSelected(id); setAllDirections(false); }} />}
    {map.hasData || selected ? <>
      {map.hasData && <View style={{ gap: 8 }}>
        <Txt size={10} medium tone={palette.muted}>YOUR STRONGEST CONNECTIONS</Txt>
        <Txt size={14} medium tone={palette.accent}>{leaders.map(topic => t(topic.label)).join(" · ")}</Txt>
      </View>}
      <View style={{ paddingTop: 16, borderTopWidth: 1, borderTopColor: palette.border, gap: 12 }}>
        <View style={u.between}>
          <Txt serif size={23}>{active.label}</Txt>
          {active.selected && <Txt size={10} tone={palette.accent}>Chosen by you</Txt>}
        </View>
        <Txt size={11} line={18} tone={palette.muted} translate={false} accessibilityLiveRegion="polite">{countText}</Txt>
        {active.connections.slice(0, 3).map(item => <Tap key={`${item.kind}:${item.id}`} label={item.title}
          onPress={() => router.push(item.kind === "course" ? { pathname: "/course/[id]", params: { id: item.id } } : { pathname: "/article/[id]", params: { id: item.id } })}
          expandTo={`/${item.kind}/${item.id}`} style={[u.row, { minHeight: 44, gap: 9 }]}>
          <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: palette.accent }} />
          <Txt translate={false} size={12} line={20} style={{ flex: 1 }}>{item.title}</Txt>
          <Txt tone={palette.muted}>›</Txt>
        </Tap>)}
        {!active.connections.length && <Txt size={12} line={20} tone={palette.muted}>{active.selected ? "Your chosen interest. Read or save something here to add connections." : "Read or save something in this topic to add a connection."}</Txt>}
      </View>
    </> : <View style={{ gap: 14 }}>
      <Txt size={12} line={21} tone={palette.muted}>Choose a few interests to start your map. Reading and saving will add more connections over time.</Txt>
    </View>}
    {!map.hasData && <Button secondary onPress={() => router.push("/interests")}>Set up my map</Button>}
    <Txt size={10} line={17} tone={palette.muted}>Tap a word to see its connections. Your map updates as you explore.</Txt>
  </View>;
}
