export type Point = { x: number; y: number };
export type WordBox = Point & { index: number; width: number; height: number };

// Calibrate using the touched word, keeping all coordinates in the event's
// coordinate system instead of mixing page coordinates with window measurements.
export function strokeOrigin(touch: { pageX: number; pageY: number; locationX: number; locationY: number }, word: Point): Point {
  return { x: touch.pageX - touch.locationX - word.x, y: touch.pageY - touch.locationY - word.y };
}

export function hitWord(point: Point, boxes: WordBox[], previous?: number): number {
  const rows: { y: number; height: number; words: WordBox[] }[] = [];
  for (const box of boxes) {
    let row = rows.find((r) => Math.abs(r.y - box.y) < 2);
    if (!row) { row = { y: box.y, height: box.height, words: [] }; rows.push(row); }
    row.height = Math.max(row.height, box.height);
    row.words.push(box);
  }
  if (!rows.length) return -1;
  const previousRow = rows.find((row) => row.words.some((w) => w.index === previous));
  const slack = previousRow ? Math.min(6, previousRow.height * 0.18) : 0;
  let row = previousRow && point.y >= previousRow.y - slack && point.y <= previousRow.y + previousRow.height + slack
    ? previousRow : undefined;
  if (!row) {
    // Pick a line before considering horizontal distance: a short first line
    // must not lose to a longer second line when the finger passes its last word.
    row = rows.reduce((best, candidate) =>
      Math.abs(point.y - candidate.y - candidate.height / 2) < Math.abs(point.y - best.y - best.height / 2) ? candidate : best);
  }
  return row.words.reduce((best, word) => {
    const distance = (w: WordBox) => Math.max(w.x - point.x, 0, point.x - w.x - w.width);
    return distance(word) < distance(best) ? word : best;
  }).index;
}
