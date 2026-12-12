import test from 'node:test';
import assert from 'node:assert/strict';
import { hitWord, strokeOrigin } from '../features/reading/hitTesting.ts';

const boxes = [
  { index: 0, x: 0, y: 0, width: 50, height: 32 },
  { index: 1, x: 50, y: 0, width: 50, height: 32 },
  { index: 2, x: 0, y: 32, width: 140, height: 32 },
  { index: 3, x: 140, y: 32, width: 100, height: 32 },
];

test('a stroke past the end of the first line stays on that line', () => {
  assert.equal(hitWord({ x: 210, y: 26 }, boxes), 1);
  assert.equal(hitWord({ x: 210, y: 26 }, boxes, 0), 1);
});

test('small vertical finger jitter does not jump to the next line', () => {
  assert.equal(hitWord({ x: 180, y: 35 }, boxes, 1), 1);
  assert.equal(hitWord({ x: 180, y: 42 }, boxes, 1), 3);
  assert.equal(hitWord({ x: 20, y: 30 }, boxes, 3), 2);
  assert.equal(hitWord({ x: 20, y: 20 }, boxes, 3), 0);
});

test('touch coordinates remain aligned after scrolling and with different window offsets', () => {
  for (const offset of [0, 24, -177, 104]) {
    const origin = strokeOrigin({ pageX: 42, pageY: 300 + offset, locationX: 12, locationY: 8 }, { x: 0, y: 0 });
    const pointer = { x: 210 + origin.x, y: 26 + origin.y };
    assert.equal(hitWord({ x: pointer.x - origin.x, y: pointer.y - origin.y }, boxes, 0), 1);
  }
});

test('horizontal selection works in both directions and can cross paragraph gaps', () => {
  assert.equal(hitWord({ x: -12, y: 16 }, boxes, 1), 0);
  const paragraphs = [boxes[0], { ...boxes[2], y: 90 }];
  assert.equal(hitWord({ x: 15, y: 100 }, paragraphs, 0), 2);
  assert.equal(hitWord({ x: 15, y: 10 }, paragraphs, 2), 0);
  assert.equal(hitWord({ x: 0, y: 0 }, []), -1);
});
