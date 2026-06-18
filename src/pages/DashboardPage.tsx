import { formatDistanceToNow, parseISO } from "date-fns";
import { ja } from "date-fns/locale";
import { Plus } from "lucide-react";
import { EmptyState } from "../components/EmptyState";
import { StatCard } from "../components/StatCard";
import { countVisits, latestPersonalBests } from "../lib/stats";
import { prettyDate, todayKey } from "../lib/date";
import type { Exercise, Screen, WorkoutDay, WorkoutExercise, WorkoutSet } from "../types";

type Props = {
  days: WorkoutDay[];
  workoutExercises: WorkoutExercise[];
  sets: WorkoutSet[];
  exercises: Exercise[];
  onOpenWorkout: (date: string) => void;
  onNavigate: (screen: Screen) => void;
};

export function DashboardPage({ days, workoutExercises, sets, exercises, onOpenWorkout, onNavigate }: Props) {
  const visits = countVisits(days);
  const recentDays = [...days].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const recentBests = latestPersonalBests(days, workoutExercises, sets, exercises);

  return (
    <>
      <button className="btn-primary w-full" type="button" onClick={() => onOpenWorkout(todayKey())}>
        <Plus size={20} />
        今日の記録を開く
      </button>

      <div className="grid grid-cols-3 gap-3">
        <StatCard label="今週" value={visits.week} sub="回" />
        <StatCard label="今月" value={visits.month} sub="回" />
        <StatCard label="30日" value={visits.last30} sub="回" />
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">直近の履歴</h2>
          <button className="text-sm font-semibold text-emerald-300" type="button" onClick={() => onNavigate("calendar")}>
            カレンダー
          </button>
        </div>
        {recentDays.length === 0 ? (
          <EmptyState text="まだ記録がありません。今日のトレーニングから始めましょう。" />
        ) : (
          <div className="space-y-2">
            {recentDays.map((day) => (
              <button key={day.id} className="panel flex w-full items-center justify-between p-4 text-left" onClick={() => onOpenWorkout(day.date)}>
                <span>
                  <span className="block font-semibold text-white">{prettyDate(day.date)}</span>
                  <span className="text-sm text-slate-400">
                    {formatDistanceToNow(parseISO(day.updatedAt), { addSuffix: true, locale: ja })}に更新
                  </span>
                </span>
                <span className="text-emerald-300">開く</span>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">最近の自己ベスト</h2>
        {recentBests.length === 0 ? (
          <EmptyState text="自己ベスト更新はまだありません。重量を記録するとここに出ます。" />
        ) : (
          <div className="space-y-2">
            {recentBests.map((best) => (
              <div key={`${best.date}-${best.exerciseName}-${best.to}`} className="panel p-4">
                <p className="font-semibold text-white">{best.exerciseName} 自己ベスト更新</p>
                <p className="mt-1 text-sm text-slate-300">
                  {prettyDate(best.date)}: {best.from}kg → {best.to}kg
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
