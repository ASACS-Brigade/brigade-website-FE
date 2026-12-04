import assert from "node:assert/strict";
import { test } from "node:test";
import {
  brigadeDate,
  calendarAgenda,
  calendarCells,
  initialCalendarMonth,
  shiftCalendarMonth,
} from "../src/lib/event-calendar.ts";

test("opens on an upcoming feature or the current Lagos month", () => {
  const today = brigadeDate(new Date("2026-11-30T23:30:00Z"));
  assert.equal(today, "2026-12-01");
  const december = { year: 2026, month: 11 };
  assert.deepEqual(initialCalendarMonth(today, "2026-07-11"), december);
  assert.deepEqual(initialCalendarMonth(today), december);
  assert.deepEqual(initialCalendarMonth(today, "2027-01-12"), { year: 2027, month: 0 });
});

test("rolls over the year and lists only activities in the displayed month", () => {
  const december = initialCalendarMonth("2026-12-04");
  const january = shiftCalendarMonth(december, 1);
  assert.deepEqual(january, { year: 2027, month: 0 });
  assert.deepEqual(shiftCalendarMonth(january, -1), december);
  const grid = calendarCells(december);
  assert.equal(grid[2], 1);
  assert.equal(grid.filter((cell) => cell !== null).length, 31);

  const events = [
    { id: "old", date: "2026-07-11", title: "July event" },
    { id: "parade", date: "2026-12-12", title: "Company Parade Night" },
    { id: "new", date: "2026-12-12", title: "Newly published gathering" },
  ];
  assert.deepEqual(calendarAgenda(events, december).map(({ date, kind }) => [date, kind]), [
    ["2026-12-12", "event"],
    ["2026-12-12", "event"],
    ["2026-12-25", "holiday"],
    ["2026-12-26", "holiday"],
  ]);
  assert.deepEqual(calendarAgenda(events, january).map(({ title, date }) => [title, date]), [
    ["New Year's Day", "2027-01-01"],
  ]);
});
