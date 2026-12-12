import { Image } from "expo-image";
import { courseById, storyCover } from "../../data/explorations";
import { getArticle } from "../../data/catalog";
import { useCards } from "../../state/cards";
import { StoryArtwork } from "../discover/StoryCard";
import { Txt, theme, u } from "../discover/ui";
import { ThemedView as View } from "../settings/native";
import { sourceTitle } from "./companion";

const size = { width: 36, height: 36, borderRadius: 7 };

export default function NoteSource({ source }: { source: string }) {
  const { cards } = useCards();
  const card = cards.find(({ id }) => id === source);
  const course = source.startsWith("course:") ? courseById(source.slice(7)) : undefined;
  const legacy = !card && !course ? getArticle(source) : undefined;
  return (
    <View style={u.row}>
      {card ? <StoryArtwork item={card} style={size} accessible={false} /> :
        course ? <Image source={course.cover} style={size} accessible={false} /> :
        legacy ? <Image source={storyCover(legacy.photo === "library" ? "literature" : legacy.photo ?? legacy.domain, legacy.domain)}
          style={size} accessible={false} /> : null}
      <Txt size={12} tone={theme.muted} numberOfLines={2} style={{ flexShrink: 1 }}>
        {card?.title ?? sourceTitle(source)}
      </Txt>
    </View>
  );
}
