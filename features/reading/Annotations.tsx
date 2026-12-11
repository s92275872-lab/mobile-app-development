import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import { Platform, View, useWindowDimensions, type GestureResponderEvent, type LayoutRectangle, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { useLibrary } from "../../state/library";
import { Tap, Txt, theme, u } from "../discover/ui";
import { markRanges, readingWords, validMarks, type MarkRange, type ReadingMark, type ReadingTool } from "./marks";

export function useReadingAnnotations(source: string, paragraphs: string[]) {
  const { library, update } = useLibrary();
  const [tool, setTool] = useState<ReadingTool>("read");
  const [history, setHistory] = useState<ReadingMark[][]>([]);
  const [status, setStatus] = useState("");
  const marks = validMarks(library.annotations[source] ?? [], paragraphs);
  useEffect(() => { setTool("read"); setHistory([]); setStatus(""); }, [source]);
  const close = useCallback(() => { setTool("read"); setStatus(""); }, []);
  const selectTool = useCallback((next: ReadingTool) => { setTool(next); setStatus(""); }, []);
  function apply(ranges: MarkRange[], selectedTool: ReadingTool = tool) {
    if (selectedTool === "read" || !ranges.length) return;
    const next = markRanges(marks, ranges, selectedTool, paragraphs);
    if (JSON.stringify(next) === JSON.stringify(marks)) return;
    setHistory((old) => [...old.slice(-19), marks]);
    update((old) => ({ ...old, annotations: { ...old.annotations, [source]: next } }));
    setStatus(selectedTool === "erase" ? "Marks erased" : selectedTool === "highlight" ? "Highlight saved" : "Underline saved");
  }
  function undo() {
    if (!history.length) return;
    const previous = history[history.length - 1];
    update((old) => ({ ...old, annotations: { ...old.annotations, [source]: previous } }));
    setHistory((old) => old.slice(0, -1));
    setStatus("Last change undone");
  }
  return { marks, tool, setTool: selectTool, close, apply, undo, canUndo: !!history.length, status };
}
type Controller = ReturnType<typeof useReadingAnnotations>;
type Point = { x: number; y: number };
type Stroke = { origin?: Point; first: Point; last: Point; start?: number; end?: number; released: boolean; tool: ReadingTool };

export function AnnotatedText({ paragraphs, controller, onDrawingChange, textStyle }: {
  paragraphs: string[];
  controller: Controller;
  onDrawingChange: (drawing: boolean) => void;
  textStyle: (paragraph: number) => { size: number; line: number; serif?: boolean };
}) {
  const root = useRef<ComponentRef<typeof View>>(null);
  const words = useMemo(() => readingWords(paragraphs), [paragraphs.join("\0")]);
  const paragraphLayouts = useRef<Record<number, LayoutRectangle>>({});
  const wordLayouts = useRef<Record<number, LayoutRectangle>>({});
  const stroke = useRef<Stroke | null>(null);
  const lastTouch = useRef(0);
  const [preview, setPreview] = useState<[number, number] | null>(null);
  const marking = controller.tool !== "read";
  useEffect(() => () => onDrawingChange(false), [onDrawingChange]);

  function nearest(point: Point, origin: Point) {
    let best = -1, distance = Infinity;
    words.forEach((word, i) => {
      const p = paragraphLayouts.current[word.paragraph], w = wordLayouts.current[i];
      if (!p || !w) return;
      const x = point.x - origin.x - p.x, y = point.y - origin.y - p.y;
      const dx = Math.max(w.x - x, 0, x - w.x - w.width);
      const dy = Math.max(w.y - y, 0, y - w.y - w.height);
      const d = dx * dx + dy * dy * 4;
      if (d < distance) { distance = d; best = i; }
    });
    return best;
  }
  function finish(g: Stroke) {
    if (stroke.current !== g) return;
    if (g.start !== undefined && g.end !== undefined && g.start >= 0 && g.end >= 0) {
      const ranges: MarkRange[] = [];
      words.slice(Math.min(g.start, g.end), Math.max(g.start, g.end) + 1).forEach((word) => {
        const previous = ranges[ranges.length - 1];
        if (previous?.paragraph === word.paragraph) previous.end = word.end;
        else ranges.push({ paragraph: word.paragraph, start: word.start, end: word.end });
      });
      controller.apply(ranges, g.tool);
    }
    stroke.current = null;
    lastTouch.current = Date.now();
    setPreview(null);
    onDrawingChange(false);
  }
  function point(e: GestureResponderEvent): Point {
    return { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY };
  }
  function start(e: GestureResponderEvent) {
    lastTouch.current = Date.now();
    const g: Stroke = { first: point(e), last: point(e), released: false, tool: controller.tool };
    stroke.current = g;
    onDrawingChange(true);
    root.current?.measureInWindow((x, y) => {
      if (stroke.current !== g) return;
      g.origin = { x, y };
      g.start = nearest(g.first, g.origin);
      g.end = nearest(g.last, g.origin);
      if (g.released) finish(g);
      else if (g.start >= 0 && g.end >= 0) setPreview([g.start, g.end]);
    });
  }
  function move(e: GestureResponderEvent) {
    const g = stroke.current;
    if (!g) return;
    g.last = point(e);
    if (g.origin) {
      g.end = nearest(g.last, g.origin);
      if (g.start !== undefined && g.start >= 0 && g.end >= 0) setPreview([g.start, g.end]);
    }
  }
  return <View ref={root} collapsable={false} style={[{ gap: 24 }, Platform.OS === "web" && marking
    ? ({ touchAction: "none", userSelect: "none" } as ViewStyle) : undefined]}
    onStartShouldSetResponderCapture={() => marking}
    onResponderGrant={start} onResponderMove={move}
    onResponderTerminationRequest={() => false}
    onResponderTerminate={() => { stroke.current = null; setPreview(null); onDrawingChange(false); }}
    onResponderRelease={(e) => {
      const g = stroke.current;
      if (!g) return;
      move(e);
      g.released = true;
      if (g.origin) finish(g);
    }}>
    {paragraphs.map((paragraph, p) => <View key={p} accessible={!marking}
      accessibilityLabel={!marking ? paragraph : undefined}
      onLayout={(e) => { paragraphLayouts.current[p] = e.nativeEvent.layout; }}
      style={{ flexDirection: "row", flexWrap: "wrap" }}>
      {words.map((word, i) => {
        if (word.paragraph !== p) return null;
        const matching = controller.marks.filter((m) => m.paragraph === p && m.start < word.end && m.end > word.start);
        const selected = preview && i >= Math.min(...preview) && i <= Math.max(...preview);
        const highlighted = matching.some((m) => m.kind === "highlight") || (selected && controller.tool === "highlight");
        const underlined = matching.some((m) => m.kind === "underline") || (selected && controller.tool === "underline");
        return <Txt key={word.start} {...textStyle(p)} selectable={false}
          onLayout={(e) => { wordLayouts.current[i] = e.nativeEvent.layout; }}
          accessibilityRole={marking ? "button" : undefined}
          accessibilityLabel={marking ? `${controller.tool} ${word.text.trim()}` : undefined}
          onPress={marking ? () => {
            if (Date.now() - lastTouch.current > 300) controller.apply([word]);
          } : undefined}
          style={{ backgroundColor: selected && controller.tool === "erase" ? "#E4DDEB" : highlighted ? "#F7E6A3" : "transparent",
            textDecorationLine: underlined ? "underline" : "none", textDecorationColor: "#9569B9", borderRadius: 3 }}>
          {word.text}
        </Txt>;
      })}
    </View>)}
  </View>;
}

function ToolIcon({ kind }: { kind: ReadingTool | "pen" | "undo" | "close" }) {
  if (kind === "highlight") return <Txt medium size={20} style={{ backgroundColor: "#F7E6A3", paddingHorizontal: 5 }}>A</Txt>;
  if (kind === "underline") return <Txt medium size={20} style={{ textDecorationLine: "underline", textDecorationColor: theme.accent }}>U</Txt>;
  const path = kind === "erase" ? "M4 15L13 6Q14 5 15 6L20 11Q21 12 20 13L13 20H8L4 16ZM8 11L16 19M13 20H22"
    : kind === "undo" ? "M9 5L4 10L9 15M4 10H14Q21 10 21 17Q21 21 15 21"
      : kind === "close" ? "M6 6L18 18M6 18L18 6" : "M4 20L5 14L16 3Q17 2 18 3L21 6Q22 7 21 8L10 19ZM14 5L19 10M4 20H12";
  return <Svg width={23} height={23} viewBox="0 0 24 24" aria-hidden>
    <Path d={path} fill="none" stroke={theme.accent} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>;
}

export function ReadingTools({ controller }: { controller: Controller }) {
  const { bottom } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const open = controller.tool !== "read";
  return <View pointerEvents="box-none" style={{ position: "absolute", right: 20, bottom: Math.max(bottom, 18), alignItems: "flex-end", gap: 12 }}>
    {open && <View style={{ width: Math.min(290, width - 40), padding: 16, gap: 14,
      borderRadius: 20, backgroundColor: "#FDFBFF", borderWidth: 1, borderColor: "white",
      boxShadow: "0 6px 24px rgba(68,43,94,.14)" }}>
      <Txt serif size={21}>Mark your reading</Txt>
      <View style={[u.row, { gap: 4 }]}>
        {(["highlight", "underline", "erase"] as const).map((tool) => <Tap key={tool}
          label={tool === "highlight" ? "Highlight text" : tool === "underline" ? "Underline text" : "Erase marks"}
          selected={controller.tool === tool} onPress={() => controller.setTool(tool)}
          style={{ flex: 1, minHeight: 60, paddingVertical: 7, alignItems: "center", gap: 5, borderRadius: 12,
            backgroundColor: controller.tool === tool ? theme.chip : "transparent" }}>
          <ToolIcon kind={tool} />
          <Txt size={10} tone={theme.deep}>{tool === "highlight" ? "Highlight" : tool === "underline" ? "Underline" : "Erase"}</Txt>
        </Tap>)}
        <Tap label="Undo last mark" disabled={!controller.canUndo} onPress={controller.undo}
          style={{ flex: 1, minHeight: 60, paddingVertical: 7, alignItems: "center", gap: 5 }}>
          <ToolIcon kind="undo" /><Txt size={10} tone={theme.deep}>Undo</Txt>
        </Tap>
      </View>
      <Txt size={11} line={18} tone={theme.muted} accessibilityLiveRegion="polite">
        {controller.status || "Drag across words, or tap a word. Close the pen to scroll and read."}
      </Txt>
    </View>}
    <Tap label={open ? "Close reading tools" : "Open reading tools"}
      onPress={() => open ? controller.close() : controller.setTool("highlight")}
      style={{ width: 54, height: 54, borderRadius: 27, alignItems: "center", justifyContent: "center",
        backgroundColor: open ? theme.chip : "#FAF6FF", borderWidth: 1, borderColor: "white",
        boxShadow: "0 4px 16px rgba(82,51,115,.16)" }}>
      <ToolIcon kind={open ? "close" : "pen"} />
    </Tap>
  </View>;
}
