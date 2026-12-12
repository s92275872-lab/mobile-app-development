import { ThemedView as View } from "../settings/native";
import { useState } from "react";

import { courseById } from "../../data/explorations";
import { useCards } from "../../state/cards";
import { getArticle } from "../../data/catalog";
import { useLibrary } from "../../state/library";
import { Empty, Tap, Txt, theme, u } from "../discover/ui";
import { openStory } from "../discover/StoryCard";
import CourseCard from "./CourseCard";
import HistoryCalendar from "./HistoryCalendar";
import { dateFromDay, dayKey, dayInRange, historyEntries, selectHistoryDay, type DateRange } from "./history";

export default function LearningHistory() {
  const { cards } = useCards();
  const { library } = useLibrary();
  const entries = historyEntries(library.reads, library.courseReads, library.progress);
  const [selected, setSelected] = useState<DateRange | null>(() => {
    const day = entries[0]?.day ?? dayKey(new Date());
    return { start: day, end: day };
  });
  const [month, setMonth] = useState(() => dateFromDay(selected?.start ?? dayKey(new Date())));
  const [rangeMode, setRangeMode] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [newest, setNewest] = useState(true);
  const rows = entries.filter((entry) => dayInRange(entry.day, selected))
    .sort((a, b) => newest ? b.at - a.at : a.at - b.at);
  const days = new Set(entries.map((entry) => entry.day));
  const format = (day: string) => dateFromDay(day).toLocaleDateString((library.uiLanguage === "zh" ? "zh-CN" : "en-US"), { month: "short", day: "numeric", year: "numeric" });
  const multipleDays = !selected || selected.start !== selected.end;
  const sameMonth = selected && selected.start.slice(0, 7) === selected.end.slice(0, 7);
  const heading = !selected ? "All reading dates" : selected.start === selected.end ? format(selected.start)
    : sameMonth && library.uiLanguage !== "zh" ? `${dateFromDay(selected.start).toLocaleDateString("en-US", { month: "short", day: "numeric" })}–${dateFromDay(selected.end).getDate()}, ${dateFromDay(selected.end).getFullYear()}`
      : `${format(selected.start)} – ${format(selected.end)}`;
  function choose(day: string) {
    const next = selectHistoryDay(selected, day, rangeMode, waiting);
    setSelected(next.selection); setWaiting(next.waiting);
  }
  return <>
    <HistoryCalendar month={month} selected={selected} days={days} onMonth={setMonth} onSelect={choose}
      rangeMode={rangeMode} waiting={waiting} onMode={(range) => {
        setRangeMode(range); setWaiting(false);
        if (!range && selected) setSelected({ start: selected.start, end: selected.start });
      }} onAll={() => { setSelected(null); setWaiting(false); }}
      onToday={() => { const today = dayKey(new Date()); setSelected({ start: today, end: today }); setWaiting(false); setRangeMode(false); setMonth(new Date()); }} />
    <View style={[u.between, { marginTop: 6, gap: 12 }]}>
      <View style={{ flex: 1, gap: 6 }}>
        <Txt serif size={22} accessibilityRole="header">{heading}</Txt>
        <Txt size={11} tone={theme.muted}>{rows.length} {rows.length === 1 ? "item" : "items"}</Txt>
      </View>
      <Tap label={newest ? "Sort oldest first" : "Sort newest first"} onPress={() => setNewest((old) => !old)}
        style={{ minHeight: 44, paddingHorizontal: 10, justifyContent: "center", borderRadius: 12, backgroundColor: "rgba(255,255,255,.55)" }}>
        <Txt size={11} tone={theme.accent}>{newest ? "Newest first ↓" : "Oldest first ↑"}</Txt>
      </Tap>
    </View>
    {!rows.length && <Empty>{!entries.length
      ? "Your reading history begins when you open a story or start a lesson."
      : "No reading in these dates. Choose a marked day or view all dates."}</Empty>}
    {rows.map((entry, index) => {
      const course = entry.kind === "course" ? courseById(entry.id) : undefined;
      const time = new Date(entry.at).toLocaleTimeString((library.uiLanguage === "zh" ? "zh-CN" : "en-US"), { hour: "numeric", minute: "2-digit" });
      const groupHeading = multipleDays && (index === 0 || rows[index - 1].day !== entry.day);
      return <View key={`${entry.kind}:${entry.id}:${entry.day}`} style={{ gap: 8 }}>
        {groupHeading && <Txt serif size={21} style={{ marginTop: 12, marginBottom: 4 }}>
          {dateFromDay(entry.day).toLocaleDateString((library.uiLanguage === "zh" ? "zh-CN" : "en-US"), { weekday: "short", month: "short", day: "numeric", year: "numeric" })}
        </Txt>}
        {course ? <>
          <Txt size={11} tone={theme.muted} style={{ marginLeft: 4 }}>Course · {time}</Txt>
          <CourseCard course={course} />
        </> : entry.kind === "article" ? <Tap style={[u.card, { padding: 16, gap: 12 }]}
          onPress={() => openStory(entry.id)} expandTo={"/article/" + entry.id}>
          <Txt serif size={19}>{cards.find((card) => card.id === entry.id)?.title ?? getArticle(entry.id)?.title ?? "Reading history"}</Txt>
          <Txt size={11} tone={theme.muted}>Article · {time}</Txt>
        </Tap> : <Empty>This course is no longer available.</Empty>}
      </View>;
    })}
  </>;
}
