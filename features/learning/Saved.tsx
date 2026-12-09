import { router } from "expo-router";
import { View } from "react-native";
import { getArticle } from "../../data/catalog";
import {
  storyById,
  courseById,
  courses,
  quote,
  quoteAuthor,
} from "../../data/explorations";
import { useLibrary, toggleBookmark } from "../../state/library";
import { Empty, Tap, Txt, u, theme } from "../discover/ui";
import { openStory } from "../discover/StoryCard";
import CourseCard, { courseLink } from "./CourseCard";
export function Saved() {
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
        const label = c?.title ?? storyById(id)?.title ?? getArticle(id)?.title;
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
              <Tap onPress={() => (c ? courseLink(c.id) : openStory(id))}>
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
export function History() {
  const { library } = useLibrary();
  const recentCourses = courses
    .filter((c) => library.progress[c.id])
    .sort((a, b) => library.progress[b.id].at - library.progress[a.id].at);
  return (
    <>
      {recentCourses.map((course) => (
        <CourseCard key={course.id} course={course} />
      ))}
      {!recentCourses.length && !library.reads.length && (
        <Empty>Your reading history begins when you open a story.</Empty>
      )}
      {library.reads.map((e) => (
        <Tap key={e.id} style={[u.card, u.pad]} onPress={() => openStory(e.id)}>
          <Txt serif size={18}>
            {storyById(e.id)?.title ??
              getArticle(e.id)?.title ??
              "Reading history"}
          </Txt>
          <Txt size={12} tone={theme.muted}>
            {new Date(e.at).toLocaleDateString("en-US")}
          </Txt>
        </Tap>
      ))}
    </>
  );
}
