import Dexie, { type Table } from "dexie";
import { initialExercises } from "../data/exercises";
import type { AppSetting, Exercise, WorkoutDay, WorkoutExercise, WorkoutSet } from "../types";
import { todayKey } from "../lib/date";

export class GymLogDb extends Dexie {
  exercises!: Table<Exercise, string>;
  workoutDays!: Table<WorkoutDay, string>;
  workoutExercises!: Table<WorkoutExercise, string>;
  workoutSets!: Table<WorkoutSet, string>;
  settings!: Table<AppSetting, string>;

  constructor() {
    super("gym-log-db");
    this.version(1).stores({
      exercises: "&id, name, bodyPart, isCustom",
      workoutDays: "&id, &date, updatedAt",
      workoutExercises: "&id, workoutDayId, exerciseId, order",
      workoutSets: "&id, workoutExerciseId, setNumber",
      settings: "&key"
    });
  }
}

export const db = new GymLogDb();

export const uid = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;
export const nowIso = () => new Date().toISOString();

export async function seedExercises() {
  const count = await db.exercises.count();
  if (count === 0) {
    await db.exercises.bulkPut(initialExercises);
  }
}

export async function ensureWorkoutDay(date = todayKey()) {
  const existing = await db.workoutDays.where("date").equals(date).first();
  if (existing) return existing;
  const timestamp = nowIso();
  const day: WorkoutDay = {
    id: uid("day"),
    date,
    createdAt: timestamp,
    updatedAt: timestamp
  };
  await db.workoutDays.add(day);
  return day;
}

export async function touchDay(workoutDayId: string) {
  await db.workoutDays.update(workoutDayId, { updatedAt: nowIso() });
}

export async function deleteWorkoutExercise(workoutExerciseId: string) {
  await db.transaction("rw", db.workoutExercises, db.workoutSets, async () => {
    await db.workoutSets.where("workoutExerciseId").equals(workoutExerciseId).delete();
    await db.workoutExercises.delete(workoutExerciseId);
  });
}

export async function exportBackup() {
  const payload = {
    version: 1,
    exportedAt: nowIso(),
    exercises: await db.exercises.toArray(),
    workoutDays: await db.workoutDays.toArray(),
    workoutExercises: await db.workoutExercises.toArray(),
    workoutSets: await db.workoutSets.toArray(),
    settings: await db.settings.toArray()
  };
  await db.settings.put({ key: "lastBackupAt", value: payload.exportedAt });
  return JSON.stringify(payload, null, 2);
}

export async function importBackup(json: string) {
  const payload = JSON.parse(json) as {
    exercises: Exercise[];
    workoutDays: WorkoutDay[];
    workoutExercises: WorkoutExercise[];
    workoutSets: WorkoutSet[];
    settings?: AppSetting[];
  };
  if (!Array.isArray(payload.exercises) || !Array.isArray(payload.workoutDays)) {
    throw new Error("バックアップJSONの形式が正しくありません。");
  }
  await db.transaction("rw", db.exercises, db.workoutDays, db.workoutExercises, db.workoutSets, db.settings, async () => {
    await Promise.all([
      db.exercises.clear(),
      db.workoutDays.clear(),
      db.workoutExercises.clear(),
      db.workoutSets.clear(),
      db.settings.clear()
    ]);
    await db.exercises.bulkPut(payload.exercises);
    await db.workoutDays.bulkPut(payload.workoutDays);
    await db.workoutExercises.bulkPut(payload.workoutExercises ?? []);
    await db.workoutSets.bulkPut(payload.workoutSets ?? []);
    await db.settings.bulkPut([
      ...(payload.settings ?? []).filter((setting) => setting.key !== "lastBackupAt"),
      { key: "lastBackupAt", value: nowIso() }
    ]);
  });
}

export async function clearAllData() {
  await db.transaction("rw", db.exercises, db.workoutDays, db.workoutExercises, db.workoutSets, db.settings, async () => {
    await db.workoutDays.clear();
    await db.workoutExercises.clear();
    await db.workoutSets.clear();
    await db.settings.clear();
    await db.exercises.clear();
    await db.exercises.bulkAdd(initialExercises);
  });
}
