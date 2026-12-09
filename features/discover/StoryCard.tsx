import { router } from "expo-router";
import { Image, View } from "react-native";
import { type Story } from "../../data/explorations";
import { Picture, Tag, Tap, Txt, theme, u } from "./ui";
export function openStory(id: string) {
  router.push({ pathname: "/article/[id]", params: { id } });
}
export function Time({ item, hero = false }: { item: Story; hero?: boolean }) {
  return (
    <View style={u.row}>
      <Picture
        asset={require("../../assets/discover/imgClock.svg")}
        w={14}
        h={14}
      />
      <Txt size={hero ? 13 : 12} tone={theme.muted}>
        {item.minutes} min read
      </Txt>
    </View>
  );
}
export default function StoryCard({
  item,
  mode = "small",
}: {
  item: Story;
  mode?: "hero" | "small" | "wide";
}) {
  const hero = mode === "hero",
    wide = mode === "wide",
    forest = item.id === "forest";
  const short = item.id !== "music" && item.id !== "stars";
  return (
    <Tap
      label={item.title + " · " + item.heading}
      onPress={() => openStory(item.id)}
      style={[
        u.card,
        wide && { flexDirection: "row", minHeight: forest ? 114 : 138 },
        !wide && { flexGrow: 1, minHeight: hero ? 363 : short ? 184 : 200 },
      ]}
    >
      <View
        style={
          wide
            ? { width: forest ? "35%" : "38.5%", alignSelf: "stretch" }
            : {
                width: "100%",
                aspectRatio: hero ? 343 / 218 : short ? 164 / 102 : 164 / 112,
                overflow: "hidden",
                borderTopLeftRadius: hero ? 17 : 15,
                borderTopRightRadius: hero ? 17 : 15,
              }
        }
      >
        <Image
          source={item.image}
          resizeMode="cover"
          style={{ position: "absolute", width: "100%", height: "100%" }}
        />
      </View>
      <View
        style={{
          flex: 1,
          paddingHorizontal: hero ? 15 : 12,
          paddingTop: hero ? 8 : 7,
          paddingBottom: hero ? 16 : 12,
          justifyContent: "center",
          gap: 5,
        }}
      >
        <Tag large={hero}>{item.tag}</Tag>
        <Txt serif medium size={hero ? 21 : 17}>
          {item.title}
        </Txt>
        {(wide || hero) && (
          <Txt size={hero ? 12 : 11} tone={theme.muted}>
            {item.excerpt}
          </Txt>
        )}
        <View style={u.between}>
          <Time item={item} hero={hero} />
          {hero && (
            <View
              style={[
                u.row,
                {
                  backgroundColor: theme.accent,
                  borderRadius: 20,
                  width: 86,
                  justifyContent: "center",
                  paddingVertical: 6,
                  gap: 3,
                },
              ]}
            >
              <Txt size={12} medium tone="white" style={{ letterSpacing: 0.4 }}>
                Explore
              </Txt>
              <View style={{ transform: [{ rotate: "-90deg" }] }}>
                <Picture
                  asset={require("../../assets/discover/imgFrame2147225230.svg")}
                  w={7}
                  h={12}
                />
              </View>
            </View>
          )}
        </View>
      </View>
    </Tap>
  );
}
