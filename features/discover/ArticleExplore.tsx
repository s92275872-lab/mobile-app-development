import { ThemedPressable as Pressable, ThemedView as View } from "../settings/native";
import { useState } from "react";
import { Image, useWindowDimensions } from "react-native";
import { type Course, type Story, lessonsOf } from "../../data/explorations";
import { useLibrary } from "../../state/library";
import { courseLink } from "../learning/CourseCard";
import { openStory } from "./StoryCard";
import { Empty, Tap, Txt, theme } from "./ui";

export default function ArticleExplore({ course, next }: { course?: Course; next?: Story }) {
  const [selected, setSelected] = useState<"course" | "read">("course");
  const { library } = useLibrary();
  const { width } = useWindowDimensions();
  const contentWidth = (Math.min(width, 560) - 72 - 16) * 0.75;
  const active = course && (selected === "course" || !next) ? "course" : "read";
  const items = [
    ...(course ? [{ id: "course" as const, title: "Course", label: "Show related course" }] : []),
    ...(next ? [{ id: "read" as const, title: "Read next", label: "Show next article" }] : []),
  ];
  if (!items.length) return <View style={{ paddingHorizontal: 36 }}>
    <Empty>More recommendations are on their way.</Empty>
  </View>;

  return <View style={{ paddingHorizontal: 36, gap: 28 }}>
    <Txt serif size={27} accessibilityRole="header">Keep exploring</Txt>
    <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 16 }}>
      <View accessibilityRole="tablist" accessibilityLabel="Explore recommendations"
        style={{ flex: 1, minWidth: 0, paddingTop: 6 }}>
        {items.length > 1 && <View pointerEvents="none" style={{ position: "absolute", left: 5,
          top: 36, height: 76, width: 1, backgroundColor: "#DFD3EB" }} />}
        {items.map((item) => <Pressable key={item.id} accessibilityRole="tab"
          accessibilityLabel={item.label} accessibilityState={{ selected: active === item.id }}
          onPress={() => setSelected(item.id)}
          style={{ flexDirection: "row", alignItems: "center", minHeight: 60, marginBottom: 16, gap: 9 }}>
          <View style={{ width: 11, height: 11, borderRadius: 6, borderWidth: 1,
            borderColor: active === item.id ? "#9676B9" : "#BFAACF",
            backgroundColor: active === item.id ? "#9676B9" : theme.bg }} />
          <Txt size={11} line={17} medium tone={active === item.id ? theme.deep : theme.muted}
            style={{ flex: 1, minWidth: 0 }}>{item.title}</Txt>
        </Pressable>)}
      </View>
      <View style={{ flex: 3, minWidth: 0 }}>
        {active === "course" && course ? (
          <Tap onPress={() => courseLink(course.id)} label={"Related course: " + course.title} expandTo={"/course/" + course.id}
            style={{ borderRadius: 14, overflow: "hidden", backgroundColor: "rgba(255,255,255,.65)" }}>
            <Image source={course.cover} accessibilityLabel={course.title}
              style={{ width: "100%", height: contentWidth / 1.45 }} />
            <View style={{ padding: 16, gap: 14 }}>
              <Txt size={9} medium tone="#8C70AF" style={{ letterSpacing: 1 }}>RELATED COURSE</Txt>
              <Txt serif size={24} line={29}>{course.title}</Txt>
              <Txt size={12} tone={theme.muted}>{lessonsOf(course).length} lessons</Txt>
              <Txt size={12} medium tone={theme.accent} style={{ marginTop: 6 }}>
                {library.progress[course.id] ? "Continue learning" : "Explore course"} ↗
              </Txt>
            </View>
          </Tap>
        ) : next && (
          <Tap onPress={() => openStory(next.id)} label={"Read next: " + next.title} expandTo={"/article/" + next.id}
            style={{ borderRadius: 14, overflow: "hidden", backgroundColor: "rgba(255,255,255,.65)" }}>
            <Image source={next.image} accessibilityLabel={next.title}
              style={{ width: "100%", height: contentWidth / 1.45 }} />
            <View style={{ padding: 16, gap: 14 }}>
              <Txt size={9} medium tone="#8C70AF" style={{ letterSpacing: 1 }}>READ NEXT</Txt>
              <Txt serif size={24} line={29}>{next.title}</Txt>
              <Txt size={12} line={19} tone={theme.muted}>{next.tag} · {next.minutes} min read</Txt>
              <Txt size={12} medium tone={theme.accent} style={{ marginTop: 6 }}>Read article ↗</Txt>
            </View>
          </Tap>
        )}
      </View>
    </View>
  </View>;
}
