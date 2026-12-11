import { usePreferences } from "../settings/Preferences";
import { ThemedView as View } from "../settings/native";

import { Tap, Txt, theme, u } from "../discover/ui";
import { calendarDays, dayKey, dayInRange, type DateRange } from "./history";

export default function HistoryCalendar({ month, selected, days, onMonth, onSelect, rangeMode, waiting, onMode, onAll, onToday }: {
  month: Date;
  selected: DateRange | null;
  days: Set<string>;
  onMonth: (date: Date) => void;
  onSelect: (day: string) => void;
  rangeMode: boolean;
  waiting: boolean;
  onMode: (range: boolean) => void;
  onAll: () => void;
  onToday: () => void;
}) {
  const { locale, language } = usePreferences();
  const today = dayKey(new Date());
  const cells = calendarDays(month.getFullYear(), month.getMonth());
  function move(offset: number) { onMonth(new Date(month.getFullYear(), month.getMonth() + offset, 1, 12)); }
  return <View style={{ padding: 14, gap: 12, borderRadius: 20, backgroundColor: "rgba(255,255,255,.65)",
    borderWidth: 1, borderColor: "rgba(255,255,255,.9)" }}>
    <View style={[u.between, { gap: 4 }]}>
      <Tap label="Previous month" onPress={() => move(-1)} style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }}>
        <Txt size={24} tone={theme.accent}>‹</Txt>
      </Tap>
      <Txt serif size={22} accessibilityRole="header">{month.toLocaleDateString(locale, { month: "long", year: "numeric" })}</Txt>
      <Tap label="Next month" onPress={() => move(1)} style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }}>
        <Txt size={24} tone={theme.accent}>›</Txt>
      </Tap>
    </View>
    <View style={[u.row, { backgroundColor: "#F0EAF6", borderRadius: 12, padding: 3, gap: 3 }]}>
      {[{ title: "Single day", range: false }, { title: "Date range", range: true }].map((mode) => <Tap
        key={mode.title} label={"Select " + mode.title.toLowerCase()} selected={rangeMode === mode.range}
        onPress={() => onMode(mode.range)} style={{ flex: 1, minHeight: 36, borderRadius: 9, alignItems: "center", justifyContent: "center",
          backgroundColor: rangeMode === mode.range ? "white" : "transparent" }}>
        <Txt size={11} medium tone={rangeMode === mode.range ? theme.accent : theme.muted}>{mode.title}</Txt>
      </Tap>)}
    </View>
    <Txt size={11} line={17} tone={theme.muted} accessibilityLiveRegion="polite">
      {rangeMode ? waiting ? "Now choose the end date." : "Choose a start date, then an end date." : "Tap a day to view your reading."}
    </Txt>
    <View style={{ flexDirection: "row" }}>
      {(language === "zh" ? ["一", "二", "三", "四", "五", "六", "日"] : ["M", "T", "W", "T", "F", "S", "S"]).map((label, i) => <View key={i} style={{ width: "14.285714%", alignItems: "center" }}>
        <Txt size={10} tone={theme.muted}>{label}</Txt>
      </View>)}
    </View>
    <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
      {cells.map((day, index) => {
        const included = !!day && !!selected && dayInRange(day, selected);
        const endpoint = !!day && (day === selected?.start || day === selected?.end);
        return day ? <Tap key={day} selected={included}
        label={`${day}${days.has(day) ? ", reading history available" : ", no reading history"}`}
        onPress={() => onSelect(day)} style={{ width: "14.285714%", minHeight: 44, alignItems: "center", justifyContent: "center", gap: 3 }}>
        {included && selected && selected.start !== selected.end && <View pointerEvents="none" style={{ position: "absolute", top: 4, height: 29,
          left: day === selected.start ? "50%" : 0, right: day === selected.end ? "50%" : 0, backgroundColor: "#EBE1F4" }} />}
        <View style={{ width: 29, height: 29, borderRadius: 15, alignItems: "center", justifyContent: "center",
          backgroundColor: endpoint ? "#9676B9" : "transparent", borderWidth: 1,
          borderColor: day === today && !endpoint ? "#C8B4DC" : "transparent" }}>
          <Txt size={12} medium={included || days.has(day)} tone={endpoint ? "white" : included || days.has(day) ? theme.ink : "#9C92A6"}>
            {Number(day.slice(-2))}
          </Txt>
        </View>
        <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: days.has(day) ? "#A082BE" : "transparent" }} />
      </Tap> : <View key={`blank-${index}`} style={{ width: "14.285714%", minHeight: 44 }} />;
      })}
    </View>
    <View style={[u.between, { borderTopWidth: 1, borderColor: "#EBE3F1", paddingTop: 6 }]}>
      <Tap label="Show all reading dates" selected={selected === null} onPress={onAll} style={{ minHeight: 36, justifyContent: "center", paddingHorizontal: 8 }}>
        <Txt size={12} medium tone={selected === null ? theme.accent : theme.muted}>All dates</Txt>
      </Tap>
      <Tap label="Show today's reading history" onPress={onToday} style={{ minHeight: 36, justifyContent: "center", paddingHorizontal: 8 }}>
        <Txt size={12} medium tone={theme.accent}>Today</Txt>
      </Tap>
    </View>
  </View>;
}
