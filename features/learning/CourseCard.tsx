import { ThemedView as View } from "../settings/native";
import { router } from "expo-router";
import { Image } from "react-native";
import { type Course, lessonsOf } from "../../data/explorations";
import { domainName } from "../../data/catalog";
import { useLibrary } from "../../state/library";
import { Tag, Tap, Txt, theme, u } from "../discover/ui";
export function courseLink(id: string) {
  router.push({ pathname: "/course/[id]", params: { id } });
}
export default function CourseCard({ course }: { course: Course }) {
  const { library } = useLibrary(),
    state = library.progress[course.id],
    count = lessonsOf(course).length;
  return (
    <Tap
      style={[u.card, u.row, { padding: 10, gap: 14 }]}
      onPress={() => courseLink(course.id)}
      expandTo={"/course/" + course.id}
    >
      <Image
        source={course.cover}
        style={{ width: 78, height: 86, borderRadius: 15 }}
      />
      <View style={{ flex: 1, gap: 7 }}>
        <Tag>{domainName(course.domain)}</Tag>
        <Txt serif size={18}>
          {course.title}
        </Txt>
        <Txt size={12} tone={theme.muted}>
          {state
            ? "Completed " + state.completed.length + " / " + count + " lessons"
            : "Course · " + count + " lessons"}
        </Txt>
      </View>
    </Tap>
  );
}
