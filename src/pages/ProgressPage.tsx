import { useMemo, useState } from "react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { EmptyState } from "../components/EmptyState";
import { progressPoints } from "../lib/stats";
import { prettyDate } from "../lib/date";
import type { Exercise, WorkoutDay, WorkoutExercise, WorkoutSet } from "../types";

type Props = {
  days: WorkoutDay[];
  workoutExercises: WorkoutExercise[];
  sets: WorkoutSet[];
  exercises: Exercise[];
};

export function ProgressPage({ days, workoutExercises, sets, exercises }: Props) {
  const usedExerciseIds = new Set(workoutExercises.map((item) => item.exerciseId));
  const selectable = exercises.filter((exercise) => usedExerciseIds.has(exercise.id));
  const [exerciseId, setExerciseId] = useState(selectable[0]?.id ?? "");
  const selectedId = exerciseId || selectable[0]?.id || "";
  const points = useMemo(() => progressPoints(selectedId, days, workoutExercises, sets), [days, selectedId, sets, workoutExercises]);
  const best = points.reduce((max, item) => Math.max(max, item.weight), 0);
  const selectedExercise = exercises.find((exercise) => exercise.id === selectedId);

  return (
    <section className="space-y-4">
      {selectable.length === 0 ? (
        <EmptyState text="重量を記録すると、種目ごとの推移グラフが見られます。" />
      ) : (
        <>
          <label>
            <span className="mb-1 block text-sm text-slate-400">種目</span>
            <select className="field" value={selectedId} onChange={(event) => setExerciseId(event.target.value)}>
              {selectable.map((exercise) => (
                <option key={exercise.id} value={exercise.id}>
                  {exercise.name}
                </option>
              ))}
            </select>
          </label>

          <div className="panel p-4">
            <p className="text-sm text-slate-400">{selectedExercise?.name}</p>
            <p className="mt-2 text-3xl font-bold text-white">最高 {best}kg</p>
          </div>

          <div className="panel h-72 p-3">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={points} margin={{ top: 16, right: 12, left: -18, bottom: 8 }}>
                <XAxis dataKey="date" tick={{ fill: "#cbd5e1", fontSize: 11 }} tickFormatter={(value) => value.slice(5)} />
                <YAxis tick={{ fill: "#cbd5e1", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,.14)", borderRadius: 8 }}
                  labelFormatter={(value) => prettyDate(String(value))}
                />
                <Line type="monotone" dataKey="weight" stroke="#22c55e" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold">直近の記録</h2>
            {[...points].reverse().slice(0, 10).map((item) => (
              <div key={`${item.date}-${item.weight}`} className="panel flex items-center justify-between p-4">
                <span>{prettyDate(item.date)}</span>
                <span className="font-bold text-emerald-300">{item.weight}kg</span>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
