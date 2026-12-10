import { router, useLocalSearchParams } from "expo-router";
import { View } from "react-native";
import { courseById, lessonsOf } from "../../../data/explorations";
import { useLibrary } from "../../../state/library";
import {
  Button,
  Empty,
  Page,
  Tag,
  Txt,
  u,
  theme,
} from "../../../features/discover/ui";
export default function LessonPage() {
  const { course: id, index } = useLocalSearchParams<{
      course: string;
      index: string;
    }>(),
    course = courseById(id),
    { library, update } = useLibrary();
  const lessons = course ? lessonsOf(course) : [],
    n = Number(index),
    l = lessons[n];
  if (!course || !l)
    return (
      <Page title="Lesson">
        <Empty>This lesson is unavailable.</Empty>
      </Page>
    );
  function finish() {
    const next = Math.min(n + 1, lessons.length - 1);
    update((old) => ({
      ...old,
      progress: {
        ...old.progress,
        [id]: {
          at: Date.now(),
          completed: [...new Set([...(old.progress[id]?.completed ?? []), n])],
          current: next,
        },
      },
    }));
    if (n + 1 < lessons.length)
      router.replace({
        pathname: "/lesson/[course]/[index]",
        params: { course: id, index: String(next) },
      });
    else router.dismissTo({ pathname: "/course/[id]", params: { id } });
  }
  return (
    <Page key={`${id}:${n}`} title={l.title} subtitle={course.title}>
      <Tag>
        Lesson {n + 1} / {lessons.length}
      </Tag>
      <View style={[u.card, u.pad]}>
        <Txt
          size={17 * library.readingScale}
          line={Math.ceil(29 * library.readingScale)}
        >
          {l.body}
        </Txt>
      </View>
      <View style={[u.card, u.pad]}>
        <Txt medium tone={theme.accent}>
          Reflection prompt
        </Txt>
        <Txt>{l.prompt}</Txt>
        <Button
          secondary
          onPress={() =>
            router.push({
              pathname: "/compose",
              params: { source: "course:" + id, question: l.prompt },
            })
          }
        >
          Write an entry
        </Button>
      </View>
      <Button onPress={finish}>
        {n + 1 === lessons.length
          ? "Finish and view progress"
          : "Finish and continue"}
      </Button>
    </Page>
  );
}
