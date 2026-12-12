import { ThemedKeyboardAvoidingView as KeyboardAvoidingView, ThemedPressable as Pressable, ThemedView as View } from "../../features/settings/native";
import { useLocalSearchParams } from "expo-router";
import { Keyboard, Linking, Platform, ScrollView, useWindowDimensions } from "react-native";
import { useEffect, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { courseById } from "../../data/explorations";
import { useCards } from "../../state/cards";
import { StoryArtwork } from "../../features/discover/StoryCard";
import ContextChat from "../../features/notes/ContextChat";
import { maxStudyContextLength } from "../../features/notes/studyChat";
import { getArticle } from "../../data/catalog";
import { useLibrary, toggleBookmark } from "../../state/library";
import { back, Empty, Page, Tap, Txt, u, theme } from "../../features/discover/ui";
import ArticleExplore from "../../features/discover/ArticleExplore";
import JournalEditor from "../../features/notes/JournalEditor";
import { CardReveal } from "../../features/navigation/CardTransition";
import { recordDailyRead } from "../../features/learning/history";
import { AnnotatedText, ReadingTools, useReadingAnnotations } from "../../features/reading/Annotations";

const sections = [
  { id: "read", title: "Read", label: "Read article" },
  { id: "journal", title: "Journal", label: "Write journal" },
  { id: "explore", title: "Explore", label: "Explore more" },
  { id: "discuss", title: "Discuss", label: "Discuss this card with AI" },
] as const;

export default function Article() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { library, update } = useLibrary();
  const { top, bottom } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [section, setSection] = useState<(typeof sections)[number]["id"]>("read");
  useEffect(() => { setSection("read"); }, [id]);
  const { cards, refreshing } = useCards();
  const s = cards.find((card) => card.id === id), legacy = getArticle(id);
  const title = s?.heading ?? legacy?.title;
  const paragraphs = s?.paragraphs ?? legacy?.body ?? [];
  const reader = useReadingAnnotations("article:" + id, paragraphs);
  const [drawing, setDrawing] = useState(false);
  useEffect(() => { if (section !== "read") reader.close(); }, [section, reader.close]);
  useEffect(() => {
    if (title) update((old) => ({
      ...old,
      reads: recordDailyRead(old.reads, id, Date.now()),
    }));
  }, [id, title, update]);
  if (!title) return <Page title="Article"><Empty>{refreshing ? "Loading article…" : "This article is unavailable."}</Empty></Page>;

  const saved = library.bookmarks.some((x) => x.id === id);
  const course = s?.course ? courseById(s.course) : undefined;
  const next = s && cards.find((t) => t.id !== id && (s.course ? t.course === s.course : t.domain === s.domain));
  const prompt = s?.prompt ?? legacy?.question;
  const mediaInset = 36;
  const mediaWidth = Math.min(width, 560) - mediaInset * 2;
  return (
    <CardReveal><KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={[u.screen, { paddingTop: Math.max(top, 12) }]}>
      <View style={[u.between, { paddingHorizontal: 20, paddingBottom: 10, gap: 16 }]}>
        <Tap label="Back" onPress={back} style={{ minHeight: 44, justifyContent: "center", paddingRight: 12 }}>
          <Txt size={14} tone={theme.muted}>‹ Back</Txt>
        </Tap>
        <Tap label={saved ? "Remove from favorites" : "Save article"} selected={saved}
          onPress={() => update((old) => toggleBookmark(old, id))}
          style={[u.row, { minHeight: 42, paddingHorizontal: 14, borderRadius: 21,
            backgroundColor: saved ? theme.chip : "rgba(255,255,255,.55)" }]}>
          <Svg width={17} height={20} viewBox="0 0 18 22" aria-hidden>
            <Path d="M4 2H14Q16 2 16 4V20L9 15.5L2 20V4Q2 2 4 2Z"
              fill={saved ? "#AB92CC" : "none"} stroke="#8263AA" strokeWidth={1.5} strokeLinejoin="round" />
          </Svg>
          <Txt size={12} medium tone={theme.accent}>{saved ? "Saved" : "Save"}</Txt>
        </Tap>
      </View>
      <View accessibilityRole="tablist" style={{ flexDirection: "row", marginHorizontal: 24,
        borderBottomWidth: 1, borderColor: "#E2D8ED" }}>
        {sections.map((item) => <Pressable key={item.id} accessibilityRole="tab"
          accessibilityLabel={item.label} accessibilityState={{ selected: section === item.id }}
          onPress={() => { Keyboard.dismiss(); setSection(item.id); }}
          style={{ flex: 1, alignItems: "center", justifyContent: "center", minHeight: 48,
            borderBottomWidth: 2, borderColor: section === item.id ? "#9573BC" : "transparent" }}>
          <Txt size={13} medium tone={section === item.id ? theme.accent : theme.muted}>{item.title}</Txt>
        </Pressable>)}
      </View>
      <ScrollView key={id + ":read"} showsVerticalScrollIndicator={false}
        scrollEnabled={Platform.OS === "web" || !drawing}
        style={{ flex: 1, display: section === "read" ? "flex" : "none" }}
        contentContainerStyle={{ paddingBottom: Math.max(bottom, 24) + 112 }}>
        <View style={{ paddingHorizontal: 24, paddingTop: 28, paddingBottom: 26, gap: 16 }}>
          <Txt size={11} medium tone="#8C70AF" style={{ letterSpacing: 1.8 }}>{s?.tag ?? legacy?.topic}</Txt>
          <Txt accessibilityRole="header" serif medium size={35} line={40}>{s?.title ?? title}</Txt>
          {s && <Txt serif size={21} line={28} tone={theme.muted}>{s.heading}</Txt>}
          <View style={[u.row, { gap: 10, flexWrap: "wrap", marginTop: 2 }]}>
            <Txt size={12} tone={theme.muted}>Beyond Editors</Txt>
            <Txt size={12} tone="#AC9ABB">·</Txt>
            <Txt size={12} tone={theme.muted}>{s?.minutes ?? legacy?.minutes} min read</Txt>
          </View>
        </View>
        {s && <View style={{ marginHorizontal: mediaInset, borderRadius: 12, overflow: "hidden", marginBottom: 30 }}>
          <StoryArtwork item={s} accessibilityLabel={s.heading} contentFit={s.imageUrl ? "contain" : "cover"}
            style={{ width: "100%", height: mediaWidth / 1.65 }} />
        </View>}
        <View style={{ paddingHorizontal: 24 }}>
          <AnnotatedText key={id} paragraphs={paragraphs} controller={reader} onDrawingChange={setDrawing}
            textStyle={(index) => ({ serif: index === 0, size: (index === 0 ? 22 : 16) * library.readingScale,
              line: Math.ceil((index === 0 ? 32 : 30) * library.readingScale) })} />
        </View>
        <View style={{ paddingHorizontal: 24, gap: 12, marginTop: 16 }}>
          {prompt && <View style={[u.card, u.pad]}><Txt medium>Reflect</Txt><Txt translate={false}>{prompt}</Txt></View>}
          {s?.source && <Tap label={s.source.label} onPress={() => { void Linking.openURL(s.source!.url).catch(() => {}); }}>
            <Txt translate={false} size={12} tone={theme.accent}>{s.source.label} ↗</Txt>
          </Tap>}
          <Tap onPress={() => setSection("discuss")} style={[u.card, u.pad, { backgroundColor: theme.chip }]}>
            <Txt medium tone={theme.deep}>Discuss this card with AI</Txt>
          </Tap>
        </View>
      </ScrollView>
      <ScrollView key={id + ":journal"} showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        style={{ flex: 1, display: section === "journal" ? "flex" : "none" }}
        contentContainerStyle={{ paddingBottom: Math.max(bottom, 24) + 24 }}>
        <JournalEditor key={id} source={id} question={prompt} embedded />
      </ScrollView>
      <ScrollView key={id + ":explore"} showsVerticalScrollIndicator={false}
        style={{ flex: 1, display: section === "explore" ? "flex" : "none" }}
        contentContainerStyle={{ paddingTop: 28, paddingBottom: Math.max(bottom, 24) + 24 }}>
        <ArticleExplore key={id} course={course} next={next} />
      </ScrollView>
      <ScrollView key={id + ":discuss"} showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        style={{ flex: 1, display: section === "discuss" ? "flex" : "none" }}
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 28, paddingBottom: Math.max(bottom, 24) + 24, gap: 12 }}>
        <Txt serif size={23}>Discuss this card with AI</Txt>
        <ContextChat
          threadKey={`card:${id}`}
          context={{
            kind: "card", id,
            title: (s?.title ?? title).slice(0, 300),
            body: paragraphs.join("\n\n").slice(0, maxStudyContextLength),
          }}
          replies={library.cardChats[id] ?? []}
          onReply={(messages) => update((old) => ({
            ...old,
            cardChats: { ...old.cardChats, [id]: [...(old.cardChats[id] ?? []), ...messages] },
          }))}
        />
      </ScrollView>
      {section === "read" && <ReadingTools controller={reader} />}
    </KeyboardAvoidingView></CardReveal>
  );
}
