import test from 'node:test';
import assert from 'node:assert/strict';
import { calendarDays, dateFromDay, dayInRange, dayKey, historyEntries, recordDailyRead, selectHistoryDay } from '../features/learning/history.ts';

const at = (day, hour = 12, minute = 0) => new Date(2026, 11, day, hour, minute).getTime();

test('revisiting an article updates today without removing earlier dates', () => {
  let reads = recordDailyRead([], 'monet', at(10));
  reads = recordDailyRead(reads, 'monet', at(11, 9));
  reads = recordDailyRead(reads, 'monet', at(11, 16));
  assert.deepEqual(reads, [{ id: 'monet', at: at(11, 16) }, { id: 'monet', at: at(10) }]);
  assert.equal(historyEntries(reads, [], {}).filter(e => e.day === '2026-12-10').length, 1);
});

test('local midnight produces separate dates and date keys round trip without UTC shifts', () => {
  const reads = recordDailyRead([{ id: 'jazz', at: at(10, 23, 59) }], 'jazz', at(11, 0, 1));
  assert.equal(reads.length, 2);
  assert.equal(dayKey(dateFromDay('2026-12-11')), '2026-12-11');
  assert.equal(dateFromDay('2026-12-11').getHours(), 12);
});

test('articles and courses mix chronologically while legacy progress stays visible', () => {
  const rows = historyEntries([{ id: 'same-id', at: at(11, 10) }],
    [{ id: 'same-id', at: at(10) }, { id: 'same-id', at: at(11, 9) }],
    { 'same-id': { at: at(11, 11) }, legacy: { at: at(11, 8) } });
  assert.deepEqual(rows.map(e => [e.kind, e.id, e.day]), [
    ['course', 'same-id', '2026-12-11'], ['article', 'same-id', '2026-12-11'],
    ['course', 'legacy', '2026-12-11'], ['course', 'same-id', '2026-12-10'],
  ]);
  assert.equal(historyEntries([{ id: 'invalid', at: NaN }], [], {}).length, 0);
});

test('calendar starts on Monday, includes leap day and crosses year boundaries', () => {
  const december = calendarDays(2026, 11);
  assert.equal(december[0], null);
  assert.equal(december[1], '2026-12-01');
  assert.equal(december.filter(Boolean).length, 31);
  assert.equal(december.length % 7, 0);
  assert.equal(calendarDays(2024, 1).filter(Boolean).length, 29);
  assert.ok(calendarDays(2024, 1).includes('2024-02-29'));
  assert.equal(calendarDays(2027, 0).find(Boolean), '2027-01-01');
});

test('selecting the 11th through the 13th includes both endpoints and the 12th', () => {
  const start = selectHistoryDay(null, '2026-12-11', true, false);
  assert.equal(start.waiting, true);
  const end = selectHistoryDay(start.selection, '2026-12-13', true, start.waiting);
  assert.equal(end.waiting, false);
  assert.deepEqual(end.selection, { start: '2026-12-11', end: '2026-12-13' });
  const days = ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14'];
  assert.deepEqual(days.filter(day => dayInRange(day, end.selection)), days.slice(1, 4));
});

test('ranges support reverse selection, cross-year dates, same-day ranges and restarting', () => {
  const first = selectHistoryDay(null, '2027-01-02', true, false);
  const reversed = selectHistoryDay(first.selection, '2026-12-30', true, true);
  assert.deepEqual(reversed.selection, { start: '2026-12-30', end: '2027-01-02' });
  assert.ok(dayInRange('2026-12-31', reversed.selection));
  assert.ok(dayInRange('2027-01-01', reversed.selection));
  const restarted = selectHistoryDay(reversed.selection, '2026-12-11', true, false);
  assert.deepEqual(selectHistoryDay(restarted.selection, '2026-12-11', true, true).selection,
    { start: '2026-12-11', end: '2026-12-11' });
  assert.deepEqual(selectHistoryDay(reversed.selection, '2026-12-15', false, true),
    { selection: { start: '2026-12-15', end: '2026-12-15' }, waiting: false });
  assert.ok(dayInRange('2026-01-01', null));
});
