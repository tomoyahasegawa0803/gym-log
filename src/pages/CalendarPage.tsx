import { addMonths, format, isSameMonth, subMonths } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { isTodayKey, monthGrid, toDateKey } from "../lib/date";
import type { WorkoutDay } from "../types";

type Props = {
  days: WorkoutDay[];
  onOpenWorkout: (date: string) => void;
};

export function CalendarPage({ days, onOpenWorkout }: Props) {
  const [month, setMonth] = useState(new Date());
  const recorded = useMemo(() => new Set(days.map((day) => day.date)), [days]);
  const grid = monthGrid(month);
  const weekdays = ["月", "火", "水", "木", "金", "土", "日"];

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <button className="icon-btn" type="button" onClick={() => setMonth((current) => subMonths(current, 1))} aria-label="前の月">
          <ChevronLeft size={20} />
        </button>
        <h2 className="text-xl font-bold">{format(month, "yyyy年 M月")}</h2>
        <button className="icon-btn" type="button" onClick={() => setMonth((current) => addMonths(current, 1))} aria-label="次の月">
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-400">
        {weekdays.map((weekday) => (
          <div key={weekday} className="py-2">
            {weekday}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {grid.map((date) => {
          const key = toDateKey(date);
          const hasWorkout = recorded.has(key);
          const today = isTodayKey(key);
          return (
            <button
              key={key}
              type="button"
              className={`relative aspect-square rounded-lg border text-sm font-semibold ${
                today
                  ? "border-emerald-300 bg-emerald-500 text-slate-950"
                  : isSameMonth(date, month)
                    ? "border-white/10 bg-slate-900 text-white"
                    : "border-white/5 bg-slate-950/40 text-slate-600"
              }`}
              onClick={() => onOpenWorkout(key)}
            >
              {format(date, "d")}
              {hasWorkout ? (
                <span className={`absolute bottom-2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full ${today ? "bg-slate-950" : "bg-emerald-300"}`} />
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}
