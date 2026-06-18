import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { db, deleteWorkoutExercise, ensureWorkoutDay, nowIso, touchDay, uid } from "../db";
import { prettyDate } from "../lib/date";
import { bodyPartLabels, equipmentLabels, moodLabels } from "../lib/labels";
import type { Exercise, Mood, WorkoutDay, WorkoutExercise, WorkoutSet } from "../types";

type Props = {
  date: string;
  days: WorkoutDay[];
  workoutExercises: WorkoutExercise[];
  sets: WorkoutSet[];
  exercises: Exercise[];
  onChooseExercise: () => void;
};

const moods = Object.keys(moodLabels) as Mood[];

function numberValue(value: string) {
  if (value === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function WorkoutPage({ date, days, workoutExercises, sets, exercises, onChooseExercise }: Props) {
  const [bestMessage, setBestMessage] = useState("");
  const day = days.find((item) => item.date === date);
  const records = useMemo(() => {
    if (!day) return [];
    return workoutExercises
      .filter((item) => item.workoutDayId === day.id)
      .sort((a, b) => a.order - b.order)
      .map((item) => ({
        ...item,
        exercise: exercises.find((exercise) => exercise.id === item.exerciseId),
        sets: sets.filter((set) => set.workoutExerciseId === item.id).sort((a, b) => a.setNumber - b.setNumber)
      }));
  }, [day, exercises, sets, workoutExercises]);

  async function updateDay(patch: Partial<WorkoutDay>) {
    const target = await ensureWorkoutDay(date);
    await db.workoutDays.update(target.id, { ...patch, updatedAt: nowIso() });
  }

  async function addSet(recordId: string) {
    const recordSets = sets.filter((set) => set.workoutExerciseId === recordId);
    await db.workoutSets.add({
      id: uid("set"),
      workoutExerciseId: recordId,
      setNumber: recordSets.length + 1,
      reps: 10
    });
    const record = workoutExercises.find((item) => item.id === recordId);
    if (record) await touchDay(record.workoutDayId);
  }

  async function updateSet(set: WorkoutSet, patch: Partial<WorkoutSet>) {
    const nextWeight = patch.weightKg;
    if (typeof nextWeight === "number") {
      const record = workoutExercises.find((item) => item.id === set.workoutExerciseId);
      const exercise = record ? exercises.find((item) => item.id === record.exerciseId) : undefined;
      const siblingRecordIds = new Set(workoutExercises.filter((item) => item.exerciseId === record?.exerciseId).map((item) => item.id));
      const previousBest = sets
        .filter((item) => item.id !== set.id && siblingRecordIds.has(item.workoutExerciseId) && typeof item.weightKg === "number")
        .reduce((max, item) => Math.max(max, item.weightKg ?? 0), 0);
      if (exercise && previousBest > 0 && nextWeight > previousBest) {
        setBestMessage(`${exercise.name}自己ベスト更新！${previousBest}kg → ${nextWeight}kg`);
        window.setTimeout(() => setBestMessage(""), 4600);
      }
    }
    await db.workoutSets.update(set.id, patch);
    const record = workoutExercises.find((item) => item.id === set.workoutExerciseId);
    if (record) await touchDay(record.workoutDayId);
  }

  async function removeSet(set: WorkoutSet) {
    await db.workoutSets.delete(set.id);
    const siblings = sets.filter((item) => item.workoutExerciseId === set.workoutExerciseId && item.id !== set.id);
    await Promise.all(siblings.map((item, index) => db.workoutSets.update(item.id, { setNumber: index + 1 })));
    const record = workoutExercises.find((item) => item.id === set.workoutExerciseId);
    if (record) await touchDay(record.workoutDayId);
  }

  async function moveRecord(record: WorkoutExercise, direction: -1 | 1) {
    const sorted = records.map((item) => ({ id: item.id, order: item.order }));
    const index = sorted.findIndex((item) => item.id === record.id);
    const swap = sorted[index + direction];
    if (!swap) return;
    await Promise.all([
      db.workoutExercises.update(record.id, { order: swap.order }),
      db.workoutExercises.update(swap.id, { order: record.order })
    ]);
    await touchDay(record.workoutDayId);
  }

  return (
    <section className="space-y-4">
      {bestMessage ? (
        <div className="fixed left-4 right-4 top-[max(16px,env(safe-area-inset-top))] z-50 mx-auto max-w-md rounded-lg border border-emerald-300 bg-emerald-500 p-4 text-center font-bold text-slate-950 shadow-xl">
          {bestMessage}
        </div>
      ) : null}

      <div className="panel space-y-3 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">{prettyDate(date)}</h2>
          <button className="btn-secondary min-h-10 px-3 py-2 text-sm" type="button" onClick={onChooseExercise}>
            <Plus size={18} />
            種目
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label>
            <span className="mb-1 block text-sm text-slate-400">体重 kg</span>
            <input
              className="field"
              inputMode="decimal"
              value={day?.bodyWeight ?? ""}
              onChange={(event) => updateDay({ bodyWeight: numberValue(event.target.value) })}
            />
          </label>
          <label>
            <span className="mb-1 block text-sm text-slate-400">時間 分</span>
            <input
              className="field"
              inputMode="numeric"
              value={day?.durationMinutes ?? ""}
              onChange={(event) => updateDay({ durationMinutes: numberValue(event.target.value) })}
            />
          </label>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <label className="col-span-3">
            <span className="mb-1 block text-sm text-slate-400">感情</span>
            <select className="field" value={day?.mood ?? ""} onChange={(event) => updateDay({ mood: (event.target.value || undefined) as Mood | undefined })}>
              <option value="">未選択</option>
              {moods.map((mood) => (
                <option key={mood} value={mood}>
                  {moodLabels[mood]}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1 block text-sm text-slate-400">疲れ</span>
            <input className="field" inputMode="numeric" min={1} max={5} value={day?.fatigueLevel ?? ""} onChange={(event) => updateDay({ fatigueLevel: numberValue(event.target.value) })} />
          </label>
          <label>
            <span className="mb-1 block text-sm text-slate-400">筋肉痛</span>
            <input className="field" inputMode="numeric" min={1} max={5} value={day?.sorenessLevel ?? ""} onChange={(event) => updateDay({ sorenessLevel: numberValue(event.target.value) })} />
          </label>
          <div className="flex items-end text-sm text-slate-400">1〜5</div>
        </div>
        <label>
          <span className="mb-1 block text-sm text-slate-400">メモ</span>
          <textarea className="field min-h-24" value={day?.memo ?? ""} onChange={(event) => updateDay({ memo: event.target.value })} />
        </label>
      </div>

      {records.length === 0 ? (
        <div className="panel p-5 text-center">
          <p className="text-slate-300">この日の種目はまだありません。</p>
          <button className="btn-primary mt-4 w-full" type="button" onClick={onChooseExercise}>
            種目を追加
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {records.map((record, index) => (
            <div key={record.id} className="panel space-y-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold">{record.exercise?.name ?? "不明な種目"}</h3>
                  {record.exercise ? (
                    <p className="text-sm text-slate-400">
                      {bodyPartLabels[record.exercise.bodyPart]}・{equipmentLabels[record.exercise.equipmentType]}
                    </p>
                  ) : null}
                </div>
                <div className="flex gap-1">
                  <button className="icon-btn" type="button" onClick={() => moveRecord(record, -1)} disabled={index === 0} aria-label="上へ">
                    <ArrowUp size={18} />
                  </button>
                  <button className="icon-btn" type="button" onClick={() => moveRecord(record, 1)} disabled={index === records.length - 1} aria-label="下へ">
                    <ArrowDown size={18} />
                  </button>
                  <button className="icon-btn text-rose-300" type="button" onClick={() => deleteWorkoutExercise(record.id)} aria-label="削除">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="grid grid-cols-[2.2rem_1fr_1fr_1fr_2.5rem] gap-2 text-xs font-semibold text-slate-400">
                  <span>Set</span>
                  <span>kg</span>
                  <span>回数</span>
                  <span>RPE</span>
                  <span />
                </div>
                {record.sets.map((set) => (
                  <div key={set.id} className="grid grid-cols-[2.2rem_1fr_1fr_1fr_2.5rem] items-center gap-2">
                    <span className="text-sm font-semibold text-slate-300">{set.setNumber}</span>
                    <input className="field px-2 py-2" inputMode="decimal" value={set.weightKg ?? ""} onChange={(event) => updateSet(set, { weightKg: numberValue(event.target.value) })} />
                    <input className="field px-2 py-2" inputMode="numeric" value={set.reps ?? ""} onChange={(event) => updateSet(set, { reps: numberValue(event.target.value) })} />
                    <input className="field px-2 py-2" inputMode="decimal" value={set.rpe ?? ""} onChange={(event) => updateSet(set, { rpe: numberValue(event.target.value) })} />
                    <button className="icon-btn h-10 w-10 text-rose-300" type="button" onClick={() => removeSet(set)} aria-label="セット削除">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
              <button className="btn-secondary w-full" type="button" onClick={() => addSet(record.id)}>
                <Plus size={18} />
                セット追加
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
