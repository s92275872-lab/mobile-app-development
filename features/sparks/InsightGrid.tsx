import {
  Image,
  View,
  StyleSheet,
  useWindowDimensions,
  type ImageSourcePropType,
} from "react-native";
import { color, Icon, Label } from "./design";

type Insight = {
  title: string;
  tag: string;
  minutes: number;
  image: ImageSourcePropType;
  description?: string;
};
const art: Insight = {
  title: "Birth of\nImpressionism",
  tag: "ART",
  minutes: 5,
  image: require("../../assets/sparks/impressionism.jpg"),
  description:
    "How Monet captured shifting light during the Industrial Revolution.",
};
const philosophy: Insight = {
  title: "Existentialism",
  tag: "PHILOSOPHY",
  minutes: 8,
  image: require("../../assets/sparks/philosophy.jpg"),
};
const history: Insight = {
  title: "A Coffee's Journey",
  tag: "HISTORY",
  minutes: 4,
  image: require("../../assets/sparks/coffee.jpg"),
};
const literature: Insight = {
  title: "The Lost Generation",
  tag: "LITERATURE",
  minutes: 6,
  image: require("../../assets/sparks/literature.jpg"),
  description: "Writers who found their voice in post-war Paris cafes.",
};
const music: Insight = {
  title: "Jazz Origins",
  tag: "MUSIC",
  minutes: 7,
  image: require("../../assets/sparks/music.jpg"),
};
const nature: Insight = {
  title: "Forest\nBathing",
  tag: "NATURE",
  minutes: 4,
  image: require("../../assets/sparks/nature.jpg"),
  description: "The Japanese practice of Shinrin-yoku for mental clarity.",
};
const science: Insight = {
  title: "Stardust",
  tag: "SCIENCE",
  minutes: 3,
  image: require("../../assets/sparks/science.jpg"),
};

function Card({
  item,
  format = "small",
}: {
  item: Insight;
  format?: "large" | "small" | "wide";
}) {
  const width = useWindowDimensions().width;
  const tallTitleSize = Math.min(20, Math.max(15, (width - 106) / 14));
  const large = format === "large",
    wide = format === "wide";
  return (
    <View
      style={[styles.card, wide && { flexDirection: "row", minHeight: 128 }]}
    >
      <View style={wide ? { width: "40%" } : { height: large ? 192 : 96 }}>
        <Image
          source={item.image}
          accessibilityLabel={item.tag}
          style={styles.image}
        />
        <View
          style={[
            styles.tag,
            wide && {
              top: 8,
              left: 8,
              paddingHorizontal: 8,
              paddingVertical: 2,
            },
          ]}
        >
          <Label
            size={wide ? 9 : 10}
            family="Satoshi-Medium"
            style={{ letterSpacing: 0.5 }}
          >
            {item.tag}
          </Label>
        </View>
      </View>
      <View
        style={{
          flexGrow: 1,
          ...(wide ? { width: "60%" } : {}),
          padding: large || wide ? 16 : 12,
          justifyContent: wide ? "center" : "flex-start",
        }}
      >
        <Label
          family="Gambetta-Medium"
          style={large ? { marginRight: -9 } : undefined}
          size={large ? tallTitleSize : wide ? 18 : 16}
          leading={large ? 25 : wide ? 24 : 22}
          tone={color.ink}
        >
          {item.title}
        </Label>
        {item.description && (
          <Label
            size={wide ? 11 : 12}
            numberOfLines={wide ? 2 : undefined}
            style={{ marginTop: large ? 8 : 4, marginBottom: large ? 16 : 8 }}
          >
            {item.description}
          </Label>
        )}
        <View
          style={[
            styles.actions,
            large && {marginRight: -7},
            !wide && { marginTop: "auto", paddingTop: large ? 0 : 4 },
          ]}
        >
          <View style={styles.time}>
            <Icon name="clock" size={large ? 12 : 10} />
            <Label size={large ? 12 : 10} tone={color.muted}>
              {item.minutes} min read
            </Label>
          </View>
          {!wide && (
            <View
              style={[
                styles.arrow,
                large && { paddingHorizontal: 7, height: 28, gap: 4 },
              ]}
            >
              {large && (
                <Label size={12} family="Satoshi-Medium">
                  Explore
                </Label>
              )}
              <Icon
                name={large ? "arrow-right" : "arrow-up-right"}
                size={12}
                tone={color.body}
              />
            </View>
          )}
        </View>
      </View>
    </View>
  );
}
function Pair({
  tall,
  small,
  reverse = false,
}: {
  tall: Insight;
  small: [Insight, Insight];
  reverse?: boolean;
}) {
  return (
    <View style={{ flexDirection: reverse ? "row-reverse" : "row", gap: 16 }}>
      <View style={styles.column}>
        <Card item={tall} format="large" />
      </View>
      <View style={styles.column}>
        {small.map((item) => (
          <Card key={item.tag} item={item} />
        ))}
      </View>
    </View>
  );
}
export function InsightGrid() {
  return (
    <View style={{ gap: 16 }}>
      <Pair tall={art} small={[philosophy, history]} />
      <Card item={literature} format="wide" />
      <Pair tall={nature} small={[music, science]} reverse />
    </View>
  );
}
const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    backgroundColor: color.paper,
    borderWidth: 1,
    borderColor: color.edge,
    borderRadius: 16,
    overflow: "hidden",
  },
  column: { flex: 1, minWidth: 0, gap: 16 },
  image: { width: "100%", height: "100%", position: "absolute" },
  tag: {
    position: "absolute",
    top: 12,
    left: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: "#FDF8F3ED",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 3,
  },
  time: { flexDirection: "row", alignItems: "center", gap: 3 },
  arrow: {
    backgroundColor: color.edge,
    borderRadius: 20,
    minWidth: 24,
    height: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
});
