import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  addDays,
  daysBetween,
  istDate,
  istTime,
  journeyDay,
} from '../src/lib/time.ts';

test('istDate shifts UTC into India Standard Time', () => {
  // 19:00 UTC is already the next calendar day in IST (+05:30).
  assert.equal(istDate('2026-12-08T19:00:00.000Z'), '2026-12-09');
  // 18:29 UTC is still the same day.
  assert.equal(istDate('2026-12-08T18:29:00.000Z'), '2026-12-08');
});

test('istDate handles the exact midnight boundary', () => {
  assert.equal(istDate('2026-12-08T18:30:00.000Z'), '2026-12-09');
});

test('istTime renders IST clock time', () => {
  assert.equal(istTime('2026-12-08T00:00:00.000Z'), '05:30');
  assert.equal(istTime('2026-12-08T18:30:00.000Z'), '00:00');
});

test('addDays crosses month and year boundaries', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2027-01-01', -1), '2026-12-31');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29'); // leap year
});

test('daysBetween counts whole days', () => {
  assert.equal(daysBetween('2026-12-01', '2026-12-08'), 7);
  assert.equal(daysBetween('2026-12-08', '2026-12-01'), -7);
  assert.equal(daysBetween('2026-12-08', '2026-12-08'), 0);
});

test('journey day is 1-based on the start date', () => {
  assert.equal(journeyDay('2026-12-08', '2026-12-08'), 1);
  assert.equal(journeyDay('2026-12-08', '2026-12-09'), 2);
  assert.equal(journeyDay('2026-12-01', '2026-12-08'), 8);
});

test('journey day never drops below 1 for dates before the start', () => {
  assert.equal(journeyDay('2026-12-08', '2026-12-01'), 1);
});
