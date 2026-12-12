import { ThemedView as View, ThemedGradient as LinearGradient } from "../../features/settings/native";
import { router, useLocalSearchParams } from "expo-router";
import { Image, useWindowDimensions } from "react-native";
import Svg, { Path } from "react-native-svg";

import { courseById, lessonsOf } from "../../data/explorations";
import { useLibrary, toggleBookmark } from "../../state/library";
import {
  Empty,
  Page,
  Tag,
  Tap,
  Txt,
  u,
  theme,
} from "../../features/discover/ui";
export default function CoursePage() {
  const { width } = useWindowDimensions();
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
  const learningLabel = finished === lessons.length ? "Revisit course" : p ? "Continue learning" : "Start learning";
  return (
    <Page title="Course outline">
      <View style={{ marginHorizontal: 16, borderRadius: 12, overflow: "hidden" }}>
        <Image source={course.cover} accessibilityLabel={course.title}
          style={{ width: "100%", height: (Math.min(width, 560) - 64) / 1.8 }} />
      </View>
      <View style={{ paddingHorizontal: 4, paddingTop: 8, gap: 18 }}>
        <Tag>Guided course</Tag>
        <Txt serif size={28} line={33} accessibilityRole="header">
          {course.title}
        </Txt>
        <Txt tone={theme.muted} line={23}>{course.about}</Txt>
        <View style={{ gap: 9 }}>
          <Txt size={12} tone={theme.muted}>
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
        <View style={[u.row, { gap: 12, marginTop: 4, alignItems: "stretch" }]}>
          <Tap onPress={() => open(resume)} label={learningLabel}
            style={{ flex: 1, minWidth: 0, borderRadius: 16, overflow: "hidden",
              borderWidth: 1, borderColor: "rgba(255,255,255,.9)",
              boxShadow: "0 4px 12px rgba(105,75,139,0.10)" }}>
            <LinearGradient colors={["#EEE4F8", "#DCC9EF"]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={[u.between, { flex: 1, minHeight: 54, paddingHorizontal: 12, paddingVertical: 10 }]}>
              <Txt medium size={13} tone="#65458F" style={{ flexShrink: 1 }}>{learningLabel}</Txt>
              <View style={{ width: 27, height: 27, borderRadius: 14, alignItems: "center",
                justifyContent: "center", backgroundColor: "rgba(255,255,255,.65)" }}>
                <Txt size={17} tone="#8260AA">↗</Txt>
              </View>
            </LinearGradient>
          </Tap>
          <Tap label={saved ? "Remove from favorites" : "Save course"} selected={saved}
            onPress={() => update((old) => toggleBookmark(old, "course:" + id))}
            style={[u.row, { minHeight: 54, paddingHorizontal: 12, justifyContent: "center", gap: 6,
              borderRadius: 16, borderWidth: 1, borderColor: "rgba(255,255,255,.9)",
              backgroundColor: saved ? "#E8DDF3" : "rgba(255,255,255,.6)" }]}>
            <Svg width={15} height={18} viewBox="0 0 18 22" aria-hidden>
              <Path d="M4 2H14Q16 2 16 4V20L9 15.5L2 20V4Q2 2 4 2Z"
                fill={saved ? "#AB92CC" : "none"} stroke="#8263AA" strokeWidth={1.5} strokeLinejoin="round" />
            </Svg>
            <Txt medium size={12} tone={theme.accent}>{saved ? "Saved" : "Save"}</Txt>
          </Tap>
        </View>
      </View>
      <Txt serif size={24} accessibilityRole="header" style={{ marginTop: 16, marginLeft: 4 }}>Course contents</Txt>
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
