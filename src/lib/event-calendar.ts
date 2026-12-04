import type { BrigadeEvent } from "../constants/events";

export type CalendarMonth = { year: number; month: number };

export type CalendarEntry =
  | (BrigadeEvent & { kind: "event" })
  | { id: string; title: string; date: string; kind: "holiday" };

export type CalendarView = {
  month: CalendarMonth;
  today: string;
  entries: CalendarEntry[];
  selectedDate: string | null;
  onSelectDate: (date: string | null) => void;
  onChangeMonth: (offset: number) => void;
};

const lagosDate = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "Africa/Lagos",
});

const monthName = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const dayName = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const fixedHolidays = [
  { month: 0, day: 1, title: "New Year's Day" },
  { month: 11, day: 25, title: "Christmas Day" },
  { month: 11, day: 26, title: "Boxing Day" },
];

export function brigadeDate(date = new Date()) {
  const parts = Object.fromEntries(lagosDate.formatToParts(date).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function initialCalendarMonth(today: string, featuredDate?: string): CalendarMonth {
  const date = featuredDate && featuredDate >= today ? featuredDate : today;
  const [year, month] = date.split("-").map(Number);
  return { year, month: month - 1 };
}

export function shiftCalendarMonth({ year, month }: CalendarMonth, offset: number): CalendarMonth {
  const date = new Date(Date.UTC(year, month + offset, 1));
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() };
}

export function calendarMonthLabel({ year, month }: CalendarMonth) {
  return monthName.format(Date.UTC(year, month, 1));
}

export function calendarDateLabel(date: string) {
  return dayName.format(new Date(`${date}T00:00:00Z`));
}

export function calendarDateId({ year, month }: CalendarMonth, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function calendarCells({ year, month }: CalendarMonth) {
  const firstDay = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return Array.from({ length: Math.ceil((firstDay + days) / 7) * 7 }, (_, i) => {
    const day = i - firstDay + 1;
    return day > 0 && day <= days ? day : null;
  });
}

export function calendarAgenda(events: BrigadeEvent[], month: CalendarMonth): CalendarEntry[] {
  const prefix = calendarDateId(month, 1).slice(0, 7);
  const entries: CalendarEntry[] = events
    .filter((event) => event.date.startsWith(`${prefix}-`))
    .map((event) => ({ ...event, kind: "event" }));

  for (const holiday of fixedHolidays) {
    if (holiday.month !== month.month) continue;
    const date = calendarDateId(month, holiday.day);
    entries.push({ id: `holiday-${date}`, title: holiday.title, date, kind: "holiday" });
  }

  return entries.sort((a, b) => a.date.localeCompare(b.date));
}
