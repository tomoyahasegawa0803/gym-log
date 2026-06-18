import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  parseISO,
  startOfMonth,
  startOfWeek
} from "date-fns";

export const toDateKey = (date: Date) => format(date, "yyyy-MM-dd");
export const todayKey = () => toDateKey(new Date());
export const prettyDate = (dateKey: string) => format(parseISO(dateKey), "M月d日");
export const isTodayKey = (dateKey: string) => isSameDay(parseISO(dateKey), new Date());

export function monthGrid(month: Date) {
  const start = startOfWeek(startOfMonth(month), { weekStartsOn: 1 });
  const end = endOfWeek(endOfMonth(month), { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end });
}
