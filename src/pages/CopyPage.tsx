import { Copy } from "lucide-react";
import { useMemo, useState } from "react";
import { db, ensureWorkoutDay, nowIso, uid } from "../db";
import { prettyDate, todayKey } from "../lib/date";
import type { WorkoutDay, WorkoutExercise, WorkoutSet } from "../types";

type Props = {
  days: WorkoutDay[];
  workoutExercises: WorkoutExercise[];
  sets: WorkoutSet[];
  onOpenWorkout: (date: string) => void;
};

export function CopyPage({ days, workoutExercises, sets, onOpenWorkout }: Props) {
  const [fromDate, setFromDate] = useState(days[0]?.date ?? "");
  const [toDate, setToDate] = useState(todayKey());
  const sortedDays = useMemo(() => [...days].sort((a, b) => b.date.localeCompare(a.date)), [days]);

  async function copyWorkout() {
    if (!fromDate || !toDate || fromDate === toDate) return;
    const fromDay = days.find((day) => day.date === fromDate);
    if (!fromDay) return;
    const targetDay = await ensureWorkoutDay(toDate);
    const sourceRecords = workoutExercises
      .filter((item) => item.workoutDayId === fromDay.id)
      .sort((a, b) => a.order - b.order);

    await db.transaction("rw", db.workoutDays, db.workoutExercises, db.workoutSets, async () => {
      for (const source of sourceRecords) {
        const nextRecordId = uid("record");
        await db.workoutExercises.add({
          id: nextRecordId,
          workoutDayId: targetDay.id,
          exerciseId: source.exerciseId,
          order: source.order,
          note: source.note
        });
        const sourceSets = sets.filter((set) => set.workoutExerciseId === source.id);
        await db.workoutSets.bulkAdd(
          sourceSets.map((set) => ({
            id: uid("set"),
            workoutExerciseId: nextRecordId,
            setNumber: set.setNumber,
            weightKg: set.weightKg,
            reps: set.reps,
            distanceKm: set.distanceKm,
            durationMinutes: set.durationMinutes,
            rpe: set.rpe
          }))
        );
      }
      await db.workoutDays.update(targetDay.id, { updatedAt: nowIso() });
    });
    onOpenWorkout(toDate);
  }

  return (
    <section className="space-y-4">
      <div className="panel space-y-4 p-4">
        <label>
          <span className="mb-1 block text-sm text-slate-400">コピー元の日付</span>
          <select className="field" value={fromDate} onChange={(event) => setFromDate(event.target.value)}>
            <option value="">選択してください</option>
            {sortedDays.map((day) => (
              <option key={day.id} value={day.date}>
                {prettyDate(day.date)} ({day.date})
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="mb-1 block text-sm text-slate-400">コピー先の日付</span>
          <input className="field" type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} />
        </label>
        <button className="btn-primary w-full" type="button" onClick={copyWorkout} disabled={!fromDate || !toDate || fromDate === toDate}>
          <Copy size={20} />
          メニューをコピー
        </button>
      </div>
      <p className="px-1 text-sm leading-6 text-slate-400">
        種目、セット、重量、回数、RPEをコピーします。コピー後は通常の記録画面で自由に編集できます。
      </p>
    </section>
  );
}
