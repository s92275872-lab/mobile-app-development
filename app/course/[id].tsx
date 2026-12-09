import { router, useLocalSearchParams } from "expo-router";
import { Image, View } from "react-native";
import { courseById, lessonsOf } from "../../data/explorations";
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
export default function CoursePage() {
  const { id } = useLocalSearchParams<{ id: string }>(),
    course = courseById(id),
    { library, update } = useLibrary();
  if (!course)
    return (
      <Page title="Course">
        <Empty>This course is unavailable.</Empty>
      </Page>
    );
  const lessons = lessonsOf(course),
    p = library.progress[id],
    finished = p?.completed.length ?? 0;
  const firstUnread = lessons.findIndex(
    (_, index) => !p?.completed.includes(index),
  );
  const resume =
    p && !p.completed.includes(p.current)
      ? p.current
      : Math.max(0, firstUnread);
  function open(index: number) {
    update((old) => ({
      ...old,
      progress: {
        ...old.progress,
        [id]: {
          completed: old.progress[id]?.completed ?? [],
          current: index,
          at: Date.now(),
        },
      },
    }));
    router.push({
      pathname: "/lesson/[course]/[index]",
      params: { course: id, index: String(index) },
    });
  }
  const saved = library.bookmarks.some((e) => e.id === "course:" + id);
  return (
    <Page title="Course outline">
      <Image
        source={course.cover}
        style={{
          width: "100%",
          height: undefined,
          aspectRatio: 2,
          borderRadius: 23,
        }}
      />
      <View style={[u.card, u.pad]}>
        <Tag>Guided course</Tag>
        <Txt serif size={26}>
          {course.title}
        </Txt>
        <Txt tone={theme.muted}>{course.about}</Txt>
        <Txt size={12}>
          {finished} / {lessons.length} lessons completed
        </Txt>
        <View
          style={{ height: 6, backgroundColor: theme.chip, borderRadius: 3 }}
        >
          <View
            style={{
              height: 6,
              width: ((finished / lessons.length) * 100 + "%") as `${number}%`,
              backgroundColor: theme.accent,
              borderRadius: 3,
            }}
          />
        </View>
      </View>
      <Button onPress={() => open(resume)}>
        {finished === lessons.length
          ? "Revisit course"
          : p
            ? "Continue learning"
            : "Start learning"}
      </Button>
      <Button
        secondary
        onPress={() => update((old) => toggleBookmark(old, "course:" + id))}
      >
        {saved ? "Remove from favorites" : "Save course"}
      </Button>
      {course.chapters.map((ch, i) => (
        <View key={ch.title} style={[u.card, u.pad]}>
          <Txt size={12} tone={theme.accent}>
            Chapter {i + 1}
          </Txt>
          <Txt serif size={21}>
            {ch.title}
          </Txt>
          {ch.lessons.map((l) => {
            const index = lessons.indexOf(l);
            return (
              <Tap
                key={l.title}
                onPress={() => open(index)}
                style={[u.between, { paddingVertical: 8 }]}
              >
                <Txt style={{ flex: 1 }}>
                  {index + 1}. {l.title}
                </Txt>
                <Txt tone={theme.accent} size={12}>
                  {p?.completed.includes(index)
                    ? "Completed"
                    : p?.current === index
                      ? "Resume"
                      : "Read"}{" "}
                  ›
                </Txt>
              </Tap>
            );
          })}
        </View>
      ))}
    </Page>
  );
}
