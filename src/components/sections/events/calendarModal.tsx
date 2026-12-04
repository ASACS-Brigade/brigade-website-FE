"use client";

import { useEffect, useRef } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  calendarCells,
  calendarDateId,
  calendarDateLabel,
  calendarMonthLabel,
  type CalendarEntry,
  type CalendarView,
} from "../../../lib/event-calendar";
import CalendarAgenda from "./calendarAgenda";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarModal({
  open,
  onClose,
  ...calendar
}: CalendarView & { open: boolean; onClose: () => void }) {
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const trigger = document.activeElement;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", closeOnEscape);
      if (trigger instanceof HTMLElement) trigger.focus();
    };
  }, [onClose, open]);

  if (!open) return null;

  const { month, entries, today, selectedDate, onSelectDate, onChangeMonth } = calendar;
  const entriesByDate = new Map<string, CalendarEntry[]>();
  for (const entry of entries) {
    const day = entriesByDate.get(entry.date) ?? [];
    day.push(entry);
    entriesByDate.set(entry.date, day);
  }

  return (
    <div className="fixed inset-0 z-[1000] grid place-items-center bg-primary/80 p-3 backdrop-blur-sm sm:p-5" role="dialog" aria-modal="true" aria-labelledby="event-calendar-modal-title">
      <div className="fixed inset-0" aria-hidden="true" onClick={onClose} />

      <div className="relative grid h-[calc(100dvh-1.5rem)] max-h-[860px] w-full max-w-7xl grid-rows-[minmax(0,1fr)_minmax(180px,36dvh)] overflow-hidden rounded-lg bg-background shadow-2xl ring-1 ring-white/15 sm:h-[calc(100dvh-2.5rem)] lg:grid-cols-[minmax(0,1fr)_360px] lg:grid-rows-none">
        <div className="min-h-0 min-w-0 overflow-y-auto">
          <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-border bg-card px-3 py-3 sm:px-5 sm:py-4">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase text-secondary">
                <CalendarDays size={15} />
                <span className="hidden sm:inline">Full Event Calendar</span>
                <span className="sm:hidden">Calendar</span>
              </span>
              <h2 id="event-calendar-modal-title" className="mt-1 text-lg font-bold text-heading sm:text-3xl" aria-live="polite">
                {calendarMonthLabel(month)}
              </h2>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button type="button" onClick={() => onChangeMonth(-1)} className="grid size-9 place-items-center rounded-lg border border-border bg-background text-heading hover:text-secondary focus-visible:ring-2 focus-visible:ring-secondary" aria-label="Previous month">
                <ChevronLeft size={18} />
              </button>
              <button type="button" onClick={() => onChangeMonth(1)} className="grid size-9 place-items-center rounded-lg border border-border bg-background text-heading hover:text-secondary focus-visible:ring-2 focus-visible:ring-secondary" aria-label="Next month">
                <ChevronRight size={18} />
              </button>
              <button ref={closeButton} type="button" onClick={onClose} className="grid size-9 place-items-center rounded-lg bg-primary text-white hover:bg-secondary focus-visible:ring-2 focus-visible:ring-secondary" aria-label="Close calendar">
                <X size={18} />
              </button>
            </div>
          </header>

          <div className="grid grid-cols-7 border-b border-border bg-primary/5">
            {DAYS.map((day) => (
              <div key={day} className="px-1 py-2 text-center text-[10px] font-bold uppercase text-muted sm:py-3 sm:text-xs">
                <span className="hidden sm:inline">{day}</span>
                <span className="sm:hidden">{day.slice(0, 1)}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-px bg-border">
            {calendarCells(month).map((day, index) => {
              if (day === null) return <div key={`empty-${index}`} className="bg-background/60" />;

              const date = calendarDateId(month, day);
              const dayEntries = entriesByDate.get(date) ?? [];
              const isSelected = selectedDate === date;
              const isToday = today === date;
              const selectDay = () => onSelectDate(isSelected ? null : date);

              return (
                <div key={date} className={`min-h-13 min-w-0 bg-card p-1 sm:min-h-24 sm:p-2 ${isSelected ? "ring-2 ring-inset ring-secondary" : ""}`}>
                  <button
                    type="button"
                    onClick={selectDay}
                    className={`inline-grid size-7 place-items-center rounded-md text-xs font-bold focus-visible:ring-2 focus-visible:ring-secondary sm:size-8 sm:text-sm ${isSelected ? "bg-primary text-white" : dayEntries.length ? "bg-secondary/15 text-heading" : "text-muted"} ${isToday ? "ring-2 ring-secondary" : ""}`}
                    aria-label={calendarDateLabel(date)}
                    aria-current={isToday ? "date" : undefined}
                    aria-pressed={isSelected}
                  >
                    {day}
                  </button>

                  {dayEntries.length > 0 && (
                    <>
                      <p className="mt-1 text-center text-[10px] font-bold text-heading sm:hidden" aria-hidden="true">{dayEntries.length}</p>
                      <div className="mt-1 hidden space-y-1 sm:block">
                        {dayEntries.slice(0, 3).map((entry) => (
                          <button key={entry.id} type="button" title={entry.title} onClick={() => onSelectDate(date)} className={`block w-full break-words rounded-md px-1.5 py-1 text-left text-[10px] font-semibold leading-tight text-heading hover:underline focus-visible:ring-2 focus-visible:ring-secondary ${entry.kind === "holiday" ? "bg-secondary/15" : "bg-primary/10"}`}>
                            {entry.title}
                          </button>
                        ))}
                        {dayEntries.length > 3 && (
                          <button type="button" onClick={() => onSelectDate(date)} className="text-[10px] font-bold text-muted underline">+{dayEntries.length - 3} more</button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <aside className="min-h-0 overflow-y-auto border-t border-border bg-background p-4 sm:p-5 lg:border-l lg:border-t-0">
          <CalendarAgenda {...calendar} onOpenEvent={onClose} />
        </aside>
      </div>
    </div>
  );
}
