export type MarkKind = "highlight" | "underline";
export type MarkRange = { paragraph: number; start: number; end: number };
export type ReadingMark = MarkRange & { kind: MarkKind; quote: string };
export type ReadingTool = "read" | MarkKind | "erase";

export function validMarks(marks: ReadingMark[], paragraphs: string[]) {
  return marks.filter((m) => m.start >= 0 && m.end > m.start &&
    m.end <= (paragraphs[m.paragraph]?.length ?? 0) &&
    paragraphs[m.paragraph].slice(m.start, m.end) === m.quote);
}

export function markRanges(previous: ReadingMark[], ranges: MarkRange[], tool: Exclude<ReadingTool, "read">,
  paragraphs: string[]): ReadingMark[] {
  let result = validMarks(previous, paragraphs);
  const make = (range: MarkRange, kind: MarkKind): ReadingMark => ({
    paragraph: range.paragraph, start: range.start, end: range.end,
    kind, quote: paragraphs[range.paragraph].slice(range.start, range.end),
  });
  for (const range of ranges) {
    if (!paragraphs[range.paragraph] || range.start < 0 || range.end <= range.start ||
      range.end > paragraphs[range.paragraph].length) continue;
    if (tool === "erase") {
      result = result.flatMap((m) => {
        if (m.paragraph !== range.paragraph || m.end <= range.start || m.start >= range.end) return [m];
        return [
          ...(m.start < range.start ? [make({ ...m, end: range.start }, m.kind)] : []),
          ...(m.end > range.end ? [make({ ...m, start: range.end }, m.kind)] : []),
        ];
      });
    } else {
      const same = result.filter((m) => m.paragraph === range.paragraph && m.kind === tool);
      const combined = [...same, make(range, tool)].sort((a, b) => a.start - b.start);
      const merged: ReadingMark[] = [];
      for (const m of combined) {
        const last = merged[merged.length - 1];
        if (last && m.start <= last.end) {
          merged[merged.length - 1] = make({ ...last, end: Math.max(last.end, m.end) }, tool);
        } else merged.push(m);
      }
      result = [...result.filter((m) => m.paragraph !== range.paragraph || m.kind !== tool), ...merged];
    }
  }
  return result;
}

export function readingWords(paragraphs: string[]) {
  return paragraphs.flatMap((text, paragraph) => Array.from(
    text.matchAll(/(?:[\u3400-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]|[^\s\u3400-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]+)\s*/gu),
    (m) => ({ paragraph, start: m.index, end: m.index + m[0].trimEnd().length, text: m[0] }),
  ));
}
