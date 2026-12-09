import { useState } from "react";
import { router } from "expo-router";
import { Image, ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { portrait, quote, quoteAuthor, stories } from "../../data/explorations";
import { useLibrary, toggleBookmark } from "../../state/library";
import { Field, Picture, Tap, Txt, theme, u } from "../../features/discover/ui";
import StoryCard from "../../features/discover/StoryCard";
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
function Pair({ first, second }: { first: number; second: number }) {
  return (
    <View style={{ flexDirection: "row", gap: 12 }}>
      {[first, second].map((i) => (
        <View key={i} style={{ flex: 1 }}>
          <StoryCard item={stories[i]} />
        </View>
      ))}
    </View>
  );
}
export default function Discover() {
  const [query, setQuery] = useState("");
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  return (
    <View style={u.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: Math.max(44, insets.top) + 13,
          paddingHorizontal: 16,
          paddingBottom: 16,
        }}
      >
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            overflow: "hidden",
          }}
        >
          <View style={{ position: "absolute", top: 0, left: 0 }}>
            <Picture
              asset={require("../../assets/discover/img11351.svg")}
              w={Math.min(width, 560)}
              h={465}
            />
          </View>
          <View style={{ height: 220, overflow: "hidden" }}>
            <View style={{ top: -108 }}>
              <Picture
                asset={require("../../assets/discover/img42981.svg")}
                w={475}
                h={328}
              />
            </View>
          </View>
          <View style={{ height: 245 }} />
        </View>
        <View style={[u.between, { marginBottom: 25 }]}>
          <View style={{ gap: 5 }}>
            <Txt size={11} medium tone={theme.muted}>
              OCT 24 · FROST'S DESCENT
            </Txt>
            <Txt serif size={31} line={36} accessibilityRole="header">
              Hello, Explorer
            </Txt>
          </View>
          <Tap label="Profile" onPress={() => router.navigate("/profile")}>
            <Image
              source={portrait}
              style={{ width: 52, height: 52, borderRadius: 26 }}
            />
          </Tap>
        </View>
        <View style={{ marginBottom: 16 }}>
          <Field
            placeholder="Search articles and topics"
            accessibilityLabel="Search articles and topics"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            clearButtonMode="while-editing"
            onSubmitEditing={() =>
              router.push({
                pathname: "/collection",
                params: { q: query.trim() },
              })
            }
          />
          {!!query.trim() && (
            <Tap
              style={{ padding: 12 }}
              onPress={() =>
                router.push({
                  pathname: "/collection",
                  params: { q: query.trim() },
                })
              }
            >
              <Txt tone={theme.accent}>Search for “{query.trim()}” ›</Txt>
            </Tap>
          )}
        </View>
        <Reflection />
        <View style={[u.between, { marginTop: 18, marginBottom: 7 }]}>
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
          <Tap onPress={() => router.push("/collection")}>
            <Txt size={13} medium tone={theme.accent}>
              View all ›
            </Txt>
          </Tap>
        </View>
        <StoryCard item={stories[0]} mode="hero" />
        <View style={{ gap: 14, marginTop: 22 }}>
          <Pair first={1} second={2} />
          <StoryCard item={stories[3]} mode="wide" />
          <Pair first={4} second={5} />
          <StoryCard item={stories[6]} mode="wide" />
        </View>
      </ScrollView>
    </View>
  );
}
