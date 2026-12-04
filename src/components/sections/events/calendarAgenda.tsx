import Link from "next/link";
import { Clock3, MapPin } from "lucide-react";
import { calendarDateLabel, calendarMonthLabel, type CalendarView } from "../../../lib/event-calendar";

export default function CalendarAgenda({
  month,
  entries,
  selectedDate,
  onSelectDate,
  onOpenEvent,
}: Pick<CalendarView, "month" | "entries" | "selectedDate" | "onSelectDate"> & {
  onOpenEvent?: () => void;
}) {
  const visible = selectedDate ? entries.filter((entry) => entry.date === selectedDate) : entries;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h3 className="text-sm font-bold text-heading" aria-live="polite">
          {selectedDate ? calendarDateLabel(selectedDate) : `${calendarMonthLabel(month)} Activities`}
        </h3>
        {selectedDate && (
          <button type="button" onClick={() => onSelectDate(null)} className="text-xs font-semibold text-heading underline underline-offset-2">
            Show full month
          </button>
        )}
      </div>

      <ul className="mt-3 space-y-3">
        {visible.map((entry) => (
          <li key={entry.id} className="min-w-0 rounded-lg bg-card p-3 ring-1 ring-border">
            <time dateTime={entry.date} className="block text-xs font-semibold text-muted">
              {calendarDateLabel(entry.date)}
            </time>
            {entry.kind === "event" ? (
              <>
                <Link href={entry.href} onClick={onOpenEvent} className="mt-1 block break-words text-sm font-bold text-foreground underline-offset-4 hover:underline focus-visible:underline">
                  {entry.title}
                </Link>
                <div className="mt-2 flex flex-col gap-1 text-xs text-muted">
                  <span className="flex items-start gap-1.5"><Clock3 size={12} className="mt-0.5 shrink-0 text-secondary" /> {entry.time}</span>
                  <span className="flex items-start gap-1.5"><MapPin size={12} className="mt-0.5 shrink-0 text-secondary" /> {entry.location}</span>
                </div>
              </>
            ) : (
              <>
                <p className="mt-1 text-sm font-bold text-foreground">{entry.title}</p>
                <p className="mt-1 text-xs text-muted">Public holiday</p>
              </>
            )}
          </li>
        ))}
      </ul>

      {visible.length === 0 && (
        <p className="text-sm text-muted">
          {selectedDate ? "Nothing is scheduled for this date." : "Nothing is scheduled for this month yet."}
        </p>
      )}
    </>
  );
}
