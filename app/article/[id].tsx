import { router, useLocalSearchParams } from "expo-router";
import { Image, View } from "react-native";
import { useEffect } from "react";
import { storyById, stories, courseById } from "../../data/explorations";
import { getArticle } from "../../data/catalog";
import { useLibrary, toggleBookmark } from "../../state/library";
import {
  Button,
  Empty,
  Page,
  Tag,
  Tap,
  Txt,
  u,
  theme,
} from "../../features/discover/ui";
import CourseCard from "../../features/learning/CourseCard";
import { openStory } from "../../features/discover/StoryCard";
export default function Article() {
  const { id } = useLocalSearchParams<{ id: string }>(),
    s = storyById(id),
    legacy = getArticle(id),
    { library, update } = useLibrary();
  const title = s?.heading ?? legacy?.title;
  useEffect(() => {
    if (title)
      update((old) => ({
        ...old,
        reads: [
          { id, at: Date.now() },
          ...old.reads.filter((e) => e.id !== id),
        ],
      }));
  }, [id, title, update]);
  if (!title)
    return (
      <Page title="Article">
        <Empty>This article is unavailable.</Empty>
      </Page>
    );
  const saved = library.bookmarks.some((x) => x.id === id),
    course = s && courseById(s.course);
  return (
    <Page title={s?.title ?? title}>
      {s && (
        <Image
          source={s.image}
          style={{
            width: "100%",
            height: undefined,
            aspectRatio: 1.8,
            borderRadius: 23,
          }}
        />
      )}
      <View style={[u.card, u.pad]}>
        <Tag>{s?.tag ?? legacy?.topic}</Tag>
        <Txt serif size={25}>
          {title}
        </Txt>
        <Txt size={12} tone={theme.muted}>
          Beyond Editors · {s?.minutes ?? legacy?.minutes} min read
        </Txt>
        {(s?.paragraphs ?? legacy?.body ?? []).map((p) => (
          <Txt
            key={p}
            size={16 * library.readingScale}
            line={Math.ceil(27 * library.readingScale)}
          >
            {p}
          </Txt>
        ))}
      </View>
      <Button
        secondary
        onPress={() => update((old) => toggleBookmark(old, id))}
      >
        {saved ? "Remove from favorites" : "Save article"}
      </Button>
      <View style={[u.card, u.pad]}>
        <Txt medium>After reading</Txt>
        <Txt>{s?.prompt ?? legacy?.question}</Txt>
        <Button
          onPress={() =>
            router.push({
              pathname: "/compose",
              params: { source: id, question: s?.prompt ?? legacy?.question },
            })
          }
        >
          Write a journal entry
        </Button>
      </View>
      {course && (
        <>
          <Txt serif size={22}>
            Related course
          </Txt>
          <CourseCard course={course} />
        </>
      )}
      {s &&
        stories
          .filter((t) => t.id !== id && t.course === s.course)
          .slice(0, 1)
          .map((t) => (
            <Tap key={t.id} onPress={() => openStory(t.id)}>
              <Txt tone={theme.accent}>Read next · {t.title} ›</Txt>
            </Tap>
          ))}
    </Page>
  );
}
