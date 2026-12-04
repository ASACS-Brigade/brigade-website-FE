"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import FadeIn from "../../layout/fade-in";
import {
  calendarCells,
  calendarDateId,
  calendarDateLabel,
  calendarMonthLabel,
  type CalendarView,
} from "../../../lib/event-calendar";
import CalendarAgenda from "./calendarAgenda";

const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export default function EventCalendar(calendar: CalendarView) {
  const { month, today, entries, selectedDate, onSelectDate, onChangeMonth } = calendar;
  const activityDates = new Set(entries.map((entry) => entry.date));

  return (
    <FadeIn>
      <div className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between bg-primary-light px-4 py-4">
          <button
            type="button"
            onClick={() => onChangeMonth(-1)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/75 transition hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-secondary"
            aria-label="Previous month"
          >
            <ChevronLeft size={18} />
          </button>

          <div className="text-center" aria-live="polite">
            <span className="block text-sm font-bold text-white">{calendarMonthLabel(month)}</span>
            <span className="text-xs text-white/65">
              {entries.length} {entries.length === 1 ? "activity" : "activities"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onChangeMonth(1)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/75 transition hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-secondary"
            aria-label="Next month"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="grid grid-cols-7 border-b border-border bg-primary/5">
          {DAYS.map((day) => (
            <div key={day} className="py-2 text-center text-[11px] font-semibold text-muted">{day}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 bg-card p-3">
          {calendarCells(month).map((day, idx) => {
            if (day === null) return <div key={`empty-${idx}`} className="h-9" />;

            const date = calendarDateId(month, day);
            const hasActivity = activityDates.has(date);
            const isSelected = selectedDate === date;
            const isToday = today === date;

            return (
              <button
                key={date}
                type="button"
                onClick={() => onSelectDate(isSelected ? null : date)}
                disabled={!hasActivity}
                className={[
                  "relative flex h-9 items-center justify-center rounded-lg text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary",
                  isSelected ? "bg-primary font-semibold text-white" : hasActivity
                    ? "font-semibold text-heading hover:bg-secondary/15"
                    : "cursor-default text-muted/60",
                  isToday ? "ring-2 ring-inset ring-secondary" : "",
                ].join(" ")}
                aria-label={hasActivity ? `View activities for ${calendarDateLabel(date)}` : calendarDateLabel(date)}
                aria-current={isToday ? "date" : undefined}
                aria-pressed={hasActivity ? isSelected : undefined}
              >
                {day}
                {hasActivity && !isSelected && (
                  <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-secondary" />
                )}
              </button>
            );
          })}
        </div>

        <div className="border-t border-border bg-background/80 p-4">
          <CalendarAgenda {...calendar} />
        </div>
      </div>
    </FadeIn>
  );
}
