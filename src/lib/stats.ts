import { endOfMonth, endOfWeek, isWithinInterval, parseISO, startOfMonth, startOfWeek, subDays } from "date-fns";
import type { Exercise, WorkoutDay, WorkoutExercise, WorkoutSet } from "../types";

export type JoinedSet = WorkoutSet & {
  day: WorkoutDay;
  workoutExercise: WorkoutExercise;
  exercise?: Exercise;
};

export function joinSets(
  days: WorkoutDay[],
  workoutExercises: WorkoutExercise[],
  sets: WorkoutSet[],
  exercises: Exercise[]
) {
  const dayById = new Map(days.map((day) => [day.id, day]));
  const exerciseById = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  const workoutExerciseById = new Map(workoutExercises.map((item) => [item.id, item]));

  return sets
    .map((set) => {
      const workoutExercise = workoutExerciseById.get(set.workoutExerciseId);
      if (!workoutExercise) return undefined;
      const day = dayById.get(workoutExercise.workoutDayId);
      if (!day) return undefined;
      return {
        ...set,
        day,
        workoutExercise,
        exercise: exerciseById.get(workoutExercise.exerciseId)
      };
    })
    .filter(Boolean) as JoinedSet[];
}

export function countVisits(days: WorkoutDay[], now = new Date()) {
  const weekRange = { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) };
  const monthRange = { start: startOfMonth(now), end: endOfMonth(now) };
  const last30Range = { start: subDays(now, 29), end: now };

  return {
    week: days.filter((day) => isWithinInterval(parseISO(day.date), weekRange)).length,
    month: days.filter((day) => isWithinInterval(parseISO(day.date), monthRange)).length,
    last30: days.filter((day) => isWithinInterval(parseISO(day.date), last30Range)).length
  };
}

export function maxWeightForExercise(
  exerciseId: string,
  workoutExercises: WorkoutExercise[],
  sets: WorkoutSet[],
  beforeDate?: string
) {
  const exerciseRecordIds = new Set(
    workoutExercises.filter((item) => item.exerciseId === exerciseId).map((item) => item.id)
  );
  return sets
    .filter((set) => exerciseRecordIds.has(set.workoutExerciseId) && typeof set.weightKg === "number")
    .filter((set) => {
      if (!beforeDate) return true;
      const workoutExercise = workoutExercises.find((item) => item.id === set.workoutExerciseId);
      return Boolean(workoutExercise);
    })
    .reduce((max, set) => Math.max(max, set.weightKg ?? 0), 0);
}

export function bodyPartCounts(
  days: WorkoutDay[],
  workoutExercises: WorkoutExercise[],
  exercises: Exercise[]
) {
  const dayIds = new Set(days.map((day) => day.id));
  const exerciseById = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  const counts = new Map<string, number>();

  workoutExercises.forEach((item) => {
    if (!dayIds.has(item.workoutDayId)) return;
    const exercise = exerciseById.get(item.exerciseId);
    if (!exercise) return;
    counts.set(exercise.bodyPart, (counts.get(exercise.bodyPart) ?? 0) + 1);
  });

  return counts;
}

export function exerciseMaxWeights(
  workoutExercises: WorkoutExercise[],
  sets: WorkoutSet[],
  exercises: Exercise[]
) {
  const exerciseByRecord = new Map(workoutExercises.map((item) => [item.id, item.exerciseId]));
  const exerciseById = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  const best = new Map<string, number>();

  sets.forEach((set) => {
    if (typeof set.weightKg !== "number") return;
    const exerciseId = exerciseByRecord.get(set.workoutExerciseId);
    if (!exerciseId) return;
    best.set(exerciseId, Math.max(best.get(exerciseId) ?? 0, set.weightKg));
  });

  return [...best.entries()]
    .map(([exerciseId, weight]) => ({ exercise: exerciseById.get(exerciseId), weight }))
    .filter((item) => item.exercise)
    .sort((a, b) => b.weight - a.weight);
}

export function latestPersonalBests(
  days: WorkoutDay[],
  workoutExercises: WorkoutExercise[],
  sets: WorkoutSet[],
  exercises: Exercise[]
) {
  const joined = joinSets(days, workoutExercises, sets, exercises)
    .filter((set) => typeof set.weightKg === "number")
    .sort((a, b) => a.day.date.localeCompare(b.day.date));
  const best = new Map<string, number>();
  const updates: Array<{ date: string; exerciseName: string; from: number; to: number }> = [];

  joined.forEach((set) => {
    if (!set.exercise || typeof set.weightKg !== "number") return;
    const prev = best.get(set.exercise.id) ?? 0;
    if (set.weightKg > prev) {
      if (prev > 0) {
        updates.push({ date: set.day.date, exerciseName: set.exercise.name, from: prev, to: set.weightKg });
      }
      best.set(set.exercise.id, set.weightKg);
    }
  });

  return updates.slice(-5).reverse();
}

export function progressPoints(
  exerciseId: string,
  days: WorkoutDay[],
  workoutExercises: WorkoutExercise[],
  sets: WorkoutSet[]
) {
  const dayById = new Map(days.map((day) => [day.id, day]));
  const recordIds = new Set(workoutExercises.filter((item) => item.exerciseId === exerciseId).map((item) => item.id));
  const byDate = new Map<string, number>();

  sets.forEach((set) => {
    if (!recordIds.has(set.workoutExerciseId) || typeof set.weightKg !== "number") return;
    const record = workoutExercises.find((item) => item.id === set.workoutExerciseId);
    const day = record ? dayById.get(record.workoutDayId) : undefined;
    if (!day) return;
    byDate.set(day.date, Math.max(byDate.get(day.date) ?? 0, set.weightKg));
  });

  return [...byDate.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, weight]) => ({ date, weight }));
}
