import { ThemedView as View } from "../settings/native";
import { router } from "expo-router";

import { useCards } from "../../state/cards";
import { getArticle } from "../../data/catalog";
import {
  courseById,
  quote,
  quoteAuthor,
} from "../../data/explorations";
import { useLibrary, toggleBookmark } from "../../state/library";
import { Empty, Tap, Txt, u, theme } from "../discover/ui";
import { openStory } from "../discover/StoryCard";
import { courseLink } from "./CourseCard";
export { default as History } from "./LearningHistory";
export function Saved() {
  const { cards } = useCards();
  const { library, update } = useLibrary();
  if (!library.bookmarks.length)
    return (
      <Empty>
        Save a story, course, or daily reflection to revisit it here.
      </Empty>
    );
  return (
    <>
      {library.bookmarks.map((entry) => {
        const id = entry.id,
          c = id.startsWith("course:") ? courseById(id.slice(7)) : undefined;
        const label = c?.title ?? cards.find((card) => card.id === id)?.title ?? getArticle(id)?.title;
        return (
          <View key={id} style={[u.card, u.pad]}>
            {id === "reflection" ? (
              <>
                <Txt serif size={18}>
                  {quote}
                </Txt>
                <Txt size={12} tone={theme.muted}>
                  {quoteAuthor}
                </Txt>
              </>
            ) : (
              <Tap onPress={() => (c ? courseLink(c.id) : openStory(id))}
                expandTo={c ? "/course/" + c.id : "/article/" + id}>
                <Txt serif size={19}>
                  {label ?? "Saved article"} ›
                </Txt>
              </Tap>
            )}
            <Tap onPress={() => update((old) => toggleBookmark(old, id))}>
              <Txt size={12} tone={theme.accent}>
                Remove from favorites
              </Txt>
            </Tap>
          </View>
        );
      })}
    </>
  );
}
