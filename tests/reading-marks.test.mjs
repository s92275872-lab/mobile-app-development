import test from 'node:test';
import assert from 'node:assert/strict';
import { markRanges, readingWords, validMarks } from '../features/reading/marks.ts';

const paragraphs = ['One two three four five.', 'A separate paragraph.'];
const range = (start, end, paragraph = 0) => ({ paragraph, start, end });

test('overlapping highlights merge without losing the selected text', () => {
  const first = markRanges([], [range(0, 7)], 'highlight', paragraphs);
  const result = markRanges(first, [range(4, 13)], 'highlight', paragraphs);
  assert.deepEqual(result, [{ ...range(0, 13), kind: 'highlight', quote: 'One two three' }]);
  assert.deepEqual(markRanges(result, [range(4, 7)], 'highlight', paragraphs), result);
});

test('underline and highlight coexist and erasing splits both correctly', () => {
  let marks = markRanges([], [range(0, 18)], 'highlight', paragraphs);
  marks = markRanges(marks, [range(0, 18)], 'underline', paragraphs);
  const erased = markRanges(marks, [range(4, 13)], 'erase', paragraphs);
  for (const kind of ['highlight', 'underline']) {
    assert.deepEqual(erased.filter(m => m.kind === kind).map(m => m.quote), ['One ', ' four']);
  }
  assert.equal(validMarks(erased, paragraphs).length, 4);
  assert.equal(marks.length, 2, 'the previous snapshot remains available for undo');
});

test('a stroke can mark multiple paragraphs while keeping sources independent', () => {
  const marks = markRanges([], [range(14, 18), range(0, 10, 1)], 'underline', paragraphs);
  assert.deepEqual(marks.map(m => m.quote), ['four', 'A separate']);
  assert.equal(markRanges(marks, [range(0, 10, 1)], 'erase', paragraphs).length, 1);
  assert.equal(validMarks(marks, ['Changed article', paragraphs[1]]).length, 1);
});

test('word offsets preserve spaces, punctuation and individually selectable Chinese characters', () => {
  const text = ['Hello, world!  A new day.', '读书，让思考留下来。'];
  const words = readingWords(text);
  for (let p = 0; p < text.length; p++) {
    assert.equal(words.filter(w => w.paragraph === p).map(w => w.text).join(''), text[p]);
    for (const word of words.filter(w => w.paragraph === p)) {
      assert.equal(text[p].slice(word.start, word.end), word.text.trimEnd());
    }
  }
  assert.ok(words.filter(w => w.paragraph === 1).length > 5);
});
