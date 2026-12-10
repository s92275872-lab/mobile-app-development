import { router } from "expo-router";
import { Image, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { type Story } from "../../data/explorations";
import { Picture, Tag, Tap, Txt, theme, u } from "./ui";
const cardRadius = 10;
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
  return (
    <Tap
      label={item.title + " · " + item.heading}
      onPress={() => openStory(item.id)}
      style={[
        u.card,
        { borderRadius: cardRadius },
        wide && { flexDirection: "row", minHeight: forest ? 114 : 138 },
        !wide && { flexGrow: 1, minHeight: hero ? 363 : 200 },
      ]}
    >
      <View
        style={
          wide
            ? { width: forest ? "35%" : "38.5%", alignSelf: "stretch" }
            : {
                width: "100%",
                aspectRatio: hero ? 343 / 218 : 164 / 112,
                overflow: "hidden",
                borderTopLeftRadius: cardRadius,
                borderTopRightRadius: cardRadius,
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
          justifyContent: mode === "small" ? "flex-start" : "center",
          gap: 5,
        }}
      >
        <Tag large={hero}>{item.tag}</Tag>
        <Txt
          serif
          medium
          size={hero ? 21 : 17}
          style={mode === "small" ? { minHeight: 46 } : undefined}
        >
          {item.title}
        </Txt>
        {(wide || hero) && (
          <Txt size={hero ? 12 : 11} tone={theme.muted}>
            {item.excerpt}
          </Txt>
        )}
        <View
          style={[
            u.between,
            { flexWrap: "wrap", gap: 8, paddingTop: 3 },
            mode === "small" && {
              marginTop: "auto",
              flexDirection: "column",
              alignItems: "stretch",
            },
          ]}
        >
          <Time item={item} hero={hero} />
          <LinearGradient
            colors={["#F5F0FA", "#E5DAF0"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              u.row,
              {
                borderRadius: 20,
                borderWidth: 1,
                borderColor: "rgba(255,255,255,.85)",
                width: 92,
                minHeight: 32,
                alignSelf: "flex-end",
                marginLeft: "auto",
                justifyContent: "center",
                paddingVertical: 6,
                gap: 7,
              },
            ]}
          >
            <Txt size={12} medium tone="#7B5BA6" style={{ letterSpacing: 0.4 }}>
              Explore
            </Txt>
            <Txt size={16} tone="#8C70AF">↗</Txt>
          </LinearGradient>
        </View>
      </View>
    </Tap>
  );
}
