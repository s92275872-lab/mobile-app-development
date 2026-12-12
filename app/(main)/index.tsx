import TopicRail from "../../features/discover/TopicRail";
import TopicPicker from "../../features/discover/TopicPicker";
import { cardTopicIds } from "../../data/discovery";
import { getTopic, topics } from "../../data/topics";
import { UserAvatar } from "../../features/settings/Avatar";
import { usePreferences } from "../../features/settings/Preferences";
import { surfaceColor } from "../../features/settings/palette";
import { ThemedPressable as Pressable, ThemedTextInput as TextInput, ThemedView as View } from "../../features/settings/native";
import { useRef, useState } from "react";
import { router } from "expo-router";
import PullRefreshScrollView from "../../features/discover/PullRefreshScrollView";
import { recommendCards, useCards } from "../../state/cards";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { quote, quoteAuthor, type Story } from "../../data/explorations";
import { useLibrary, toggle, toggleBookmark } from "../../state/library";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  Mask,
  Path,
  Rect,
  Stop,
} from "react-native-svg";
import { Empty, Picture, Tap, Txt, theme, u } from "../../features/discover/ui";
import StoryCard from "../../features/discover/StoryCard";

const discoverEdge = (dark: boolean) => dark ? "#482F64" : "#DFC8FF";

function DiscoverBackground() {
  const { dark } = usePreferences();
  // Scale the entire Figma artboard horizontally so both gradient layers reach the edge.
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 465,
        overflow: "hidden",
      }}
    >
      <Svg
        width="100%"
        height={465}
        viewBox="0 0 375 465"
        preserveAspectRatio="none"
        aria-hidden={true}
      >
        <Defs>
          <LinearGradient id="discoverBase" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0" stopColor={surfaceColor("#F2EAFF", dark)} />
            <Stop offset="1" stopColor={surfaceColor(theme.bg, dark)} />
          </LinearGradient>
          <LinearGradient id="discoverWash" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0" stopColor={discoverEdge(dark)} />
            <Stop offset="1" stopColor={surfaceColor("#EAE3F5", dark)} stopOpacity={0} />
          </LinearGradient>
          <LinearGradient id="discoverGlowTop" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0" stopColor="white" stopOpacity={0} />
            <Stop offset="1" stopColor="white" />
          </LinearGradient>
          <Mask id="discoverGlowMask" maskUnits="userSpaceOnUse" x={0} y={0} width={375} height={465}>
            <Rect width={375} height={32} fill="url(#discoverGlowTop)" />
            <Rect y={32} width={375} height={433} fill="white" />
          </Mask>
          <LinearGradient
            id="discoverGlow"
            gradientUnits="userSpaceOnUse"
            x1={298.147}
            y1={99.945}
            x2={361.207}
            y2={-72.4205}
          >
            <Stop offset="0" stopColor="white" stopOpacity={0.09} />
            <Stop offset="1" stopColor="white" stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width={375} height={465} fill="url(#discoverBase)" />
        <Rect width={375} height={220} fill="url(#discoverWash)" />
        <Ellipse
          cx={310.5}
          cy={-10}
          rx={164.5}
          ry={98}
          fill="url(#discoverGlow)"
          mask="url(#discoverGlowMask)"
        />
      </Svg>
    </View>
  );
}

function HomeSearch() {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  function submit() {
    const q = query.trim();
    if (q) router.push({ pathname: "/collection", params: { q } });
    else input.current?.focus();
  }
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        width: "88%",
        maxWidth: 420,
        marginBottom: 18,
        borderRadius: 12,
        backgroundColor: focused ? "#FFFFFF" : "rgba(250,248,252,0.80)",
        borderWidth: 1,
        borderColor: focused ? "#D5D5DC" : "rgba(117,86,181,0.13)",
        boxShadow: focused
          ? "0 3px 10px rgba(88,64,120,0.10), 0 0 0 3px rgba(255,255,255,0.75)"
          : "0 3px 10px rgba(88,64,120,0.10)",
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Search"
        onPress={submit}
        hitSlop={4}
        style={{
          width: 44,
          minHeight: 36,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Svg width={21} height={21} viewBox="0 0 24 24" aria-hidden={true}>
          <Circle
            cx={10.4}
            cy={10.4}
            r={6.9}
            fill="none"
            stroke={focused ? theme.accent : theme.muted}
            strokeWidth={1.9}
          />
          <Path
            d="m15.5 15.5 5 5"
            fill="none"
            stroke={focused ? theme.accent : theme.muted}
            strokeWidth={1.9}
            strokeLinecap="round"
          />
        </Svg>
      </Pressable>
      <TextInput
        ref={input}
        value={query}
        onChangeText={setQuery}
        placeholder={focused ? "Search articles and topics" : ""}
        accessibilityLabel="Search articles and topics"
        placeholderTextColor={theme.muted}
        selectionColor={theme.accent}
        autoCapitalize="none"
        returnKeyType="search"
        clearButtonMode="never"
        underlineColorAndroid="transparent"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onSubmitEditing={submit}
        style={{
          flex: 1,
          minWidth: 0,
          minHeight: 36,
          paddingVertical: 6,
          paddingLeft: 0,
          paddingRight: 8,
          fontFamily: "Inter",
          fontSize: 15,
          color: theme.ink,
          outlineWidth: 0,
          outlineStyle: "solid",
        }}
      />
      {query.length > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={4}
          onPress={() => {
            setQuery("");
            input.current?.focus();
          }}
          style={{
            width: 44,
            minHeight: 36,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Svg width={18} height={18} viewBox="0 0 18 18" aria-hidden={true}>
            <Circle cx={9} cy={9} r={8} fill={theme.muted} />
            <Path
              d="m6.5 6.5 5 5m0-5-5 5"
              stroke="white"
              strokeWidth={1.6}
              strokeLinecap="round"
            />
          </Svg>
        </Pressable>
      )}
    </View>
  );
}
function Reflection() {
  const { library, update } = useLibrary(),
    saved = library.bookmarks.some((x) => x.id === "reflection");
  return (
    <View
      style={[
        u.card,
        {
          minHeight: 174,
          backgroundColor: "rgba(255,255,255,.2)",
          padding: 18,
          gap: 10,
        },
      ]}
    >
      <View
        pointerEvents="none"
        style={{ position: "absolute", top: 37, left: "60%" }}
      >
        <Picture
          asset={require("../../assets/discover/imgGroup232.svg")}
          w={255}
          h={231}
        />
      </View>
      <View style={u.between}>
        <Txt medium size={10} tone={theme.muted}>
          DAILY REFLECTION
        </Txt>
        <Tap
          label={saved ? "Remove saved quote" : "Save quote"}
          selected={saved}
          onPress={() => update((old) => toggleBookmark(old, "reflection"))}
          style={{
            width: 34,
            height: 34,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <View style={{ position: "absolute" }}>
            <Picture
              asset={require("../../assets/discover/imgEllipse2.svg")}
              w={34}
              h={34}
            />
          </View>
          <Picture
            asset={require("../../assets/discover/imgFrame.svg")}
            w={20}
            h={20}
            tint={saved ? theme.accent : undefined}
          />
        </Tap>
      </View>
      <Txt serif size={18} line={25}>{`“${quote}”`}</Txt>
      <Txt size={12} tone={theme.muted}>
        {quoteAuthor}
      </Txt>
    </View>
  );
}
function Pair({ cards }: { cards: Story[] }) {
  if (!cards.length) return null;
  return (
    <View style={{ flexDirection: "row", gap: 18 }}>
      {cards.map((card) => (
        <View key={card.id} style={{ flex: 1, minWidth: 0 }}>
          <StoryCard item={card} />
        </View>
      ))}
    </View>
  );
}
export default function Discover() {
  const { dark, language, locale, palette, t } = usePreferences();
  const insets = useSafeAreaInsets();
  const { library } = useLibrary();
  const { cards, refresh } = useCards();
  const [applied, setApplied] = useState<string[]>([]);
  const [draft, setDraft] = useState<string[]>([]);
  const [pickerDraft, setPickerDraft] = useState<string[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const filterByTopics = (selected: readonly string[]) => selected.length
    ? cards.filter((card) => cardTopicIds(card).some((topic) => selected.includes(topic)))
    : cards;
  const counts = new Map(topics.map(({ id }) => [id, filterByTopics([id]).length]));
  const recommended = recommendCards(
    filterByTopics(applied), applied.length ? applied : library.interests,
    new Set(library.reads.map(({ id }) => id)), 7,
  );
  const hasPendingTopics = draft.length !== applied.length || draft.some((topic) => !applied.includes(topic));
  const topicNames = applied.map((id) => {
    const topic = getTopic(id);
    return (language === "zh" ? topic?.shortNameZh : topic?.shortName) ?? id;
  }).join(" · ");
  function applyTopics(selected: string[]) {
    setApplied(selected);
    setDraft(selected);
    setPickerOpen(false);
  }
  const today = new Date().toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    weekday: "long",
  });
  return (
    <View style={u.screen}>
      <PullRefreshScrollView
        pullToRefresh={{ refresh, edgeColor: discoverEdge(dark), indicatorTop: Math.max(insets.top, 12) }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: Math.max(44, insets.top) + 13,
          paddingHorizontal: 16,
          paddingBottom: 16,
          flexGrow: 1,
          backgroundColor: palette.bg,
        }}
      >
        <DiscoverBackground />
        <View style={[u.between, { marginBottom: 25 }]}>
          <View style={{ flex: 1, minWidth: 0, gap: 12 }}>
            <Txt serif size={15} tone="#8C70A6" style={{ fontStyle: "italic", letterSpacing: 0.3 }}>
              {today}
            </Txt>
            <Txt translate={false} serif size={31} line={36} accessibilityRole="header">
              {t("Hello,")} {library.displayName}
            </Txt>
          </View>
          <Tap label="Profile" onPress={() => router.navigate("/profile")}>
            <UserAvatar size={52} />
          </Tap>
        </View>
        <HomeSearch />
        <TopicRail
          selected={draft}
          canApply={hasPendingTopics}
          onToggle={(id) => setDraft((old) => toggle(old, id))}
          onBrowse={() => { setPickerDraft(draft); setPickerOpen(true); }}
          onApply={() => applyTopics(draft)}
        />
        <Reflection />
        <View style={{ marginTop: 22, marginBottom: 12 }}>
          <View style={[u.row, { gap: 6 }]}>
            <Picture
              asset={require("../../assets/discover/spark.svg")}
              w={27}
              h={25}
            />
            <Txt serif medium size={25} line={30}>
              Sparks of Insight
            </Txt>
          </View>
        </View>
        {!!applied.length && (
          <View style={[u.between, { marginBottom: 12, gap: 10 }]}>
            <Txt size={12} tone={palette.muted} translate={false} accessibilityLiveRegion="polite" style={{ flex: 1 }}>
              {t("Recommended topics")} · {topicNames}
            </Txt>
            <Tap onPress={() => applyTopics([])} style={{ minHeight: 44, justifyContent: "center" }}>
              <Txt size={12} tone={palette.accent}>Clear topics</Txt>
            </Tap>
          </View>
        )}
        <Tap
          onPress={() => router.push("/collection")}
          label="View all articles"
          style={[
            u.card,
            u.between,
            {
              alignSelf: "flex-start",
              minHeight: 44,
              paddingHorizontal: 16,
              paddingVertical: 9,
              marginBottom: 16,
              gap: 16,
              backgroundColor: "rgba(255,255,255,.2)",
            },
          ]}
        >
          <Txt size={15} medium tone="#8C70AF">View all articles</Txt>
          <Txt size={20} tone="#9B82B9">→</Txt>
        </Tap>
        {recommended[0] && <StoryCard item={recommended[0]} mode="hero" />}
        {!recommended.length && !!applied.length && <Empty>No cards match these topics yet.</Empty>}
        <View style={{ gap: 22, marginTop: 22 }}>
          <Pair cards={recommended.slice(1, 3)} />
          {recommended[3] && <StoryCard item={recommended[3]} mode="wide" />}
          <Pair cards={recommended.slice(4, 6)} />
          {recommended[6] && <StoryCard item={recommended[6]} mode="wide" />}
        </View>
      </PullRefreshScrollView>
      <TopicPicker
        open={pickerOpen}
        selected={pickerDraft}
        counts={counts}
        resultCount={filterByTopics(pickerDraft).length}
        onSelect={(id) => setPickerDraft((old) => toggle(old, id))}
        onClear={() => setPickerDraft([])}
        onClose={() => setPickerOpen(false)}
        onApply={() => applyTopics(pickerDraft)}
      />
    </View>
  );
}
