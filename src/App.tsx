import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useState } from "react";
import { Layout } from "./components/Layout";
import { db, ensureWorkoutDay, seedExercises, touchDay, uid } from "./db";
import { todayKey } from "./lib/date";
import { CalendarPage } from "./pages/CalendarPage";
import { CopyPage } from "./pages/CopyPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ExerciseSelectPage } from "./pages/ExerciseSelectPage";
import { ProgressPage } from "./pages/ProgressPage";
import { SettingsPage } from "./pages/SettingsPage";
import { WorkoutPage } from "./pages/WorkoutPage";
import type { Exercise, Screen } from "./types";

const titles: Record<Screen, string> = {
  dashboard: "ダッシュボード",
  calendar: "カレンダー",
  workout: "トレーニング記録",
  exerciseSelect: "種目選択",
  copy: "過去メニューコピー",
  progress: "進捗・グラフ",
  settings: "設定"
};

export default function App() {
  const [screen, setScreen] = useState<Screen>("dashboard");
  const [selectedDate, setSelectedDate] = useState(todayKey());

  useEffect(() => {
    seedExercises();
  }, []);

  const exercises = useLiveQuery(() => db.exercises.toArray(), [], []) ?? [];
  const days = useLiveQuery(() => db.workoutDays.toArray(), [], []) ?? [];
  const workoutExercises = useLiveQuery(() => db.workoutExercises.toArray(), [], []) ?? [];
  const sets = useLiveQuery(() => db.workoutSets.toArray(), [], []) ?? [];
  const settings = useLiveQuery(() => db.settings.toArray(), [], []) ?? [];

  function openWorkout(date: string) {
    setSelectedDate(date);
    setScreen("workout");
  }

  async function addExerciseToSelectedDate(exercise: Exercise) {
    const day = await ensureWorkoutDay(selectedDate);
    const currentItems = workoutExercises.filter((item) => item.workoutDayId === day.id);
    const recordId = uid("record");
    await db.transaction("rw", db.workoutExercises, db.workoutSets, db.workoutDays, async () => {
      await db.workoutExercises.add({
        id: recordId,
        workoutDayId: day.id,
        exerciseId: exercise.id,
        order: currentItems.length + 1
      });
      await db.workoutSets.add({
        id: uid("set"),
        workoutExerciseId: recordId,
        setNumber: 1,
        reps: exercise.bodyPart === "cardio" ? undefined : 10
      });
      await touchDay(day.id);
    });
    setScreen("workout");
  }

  return (
    <Layout current={screen} title={titles[screen]} onNavigate={setScreen}>
      {screen === "dashboard" ? (
        <DashboardPage days={days} workoutExercises={workoutExercises} sets={sets} exercises={exercises} onOpenWorkout={openWorkout} onNavigate={setScreen} />
      ) : null}
      {screen === "calendar" ? <CalendarPage days={days} onOpenWorkout={openWorkout} /> : null}
      {screen === "workout" ? (
        <WorkoutPage date={selectedDate} days={days} workoutExercises={workoutExercises} sets={sets} exercises={exercises} onChooseExercise={() => setScreen("exerciseSelect")} />
      ) : null}
      {screen === "exerciseSelect" ? <ExerciseSelectPage exercises={exercises} onSelect={addExerciseToSelectedDate} /> : null}
      {screen === "copy" ? <CopyPage days={days} workoutExercises={workoutExercises} sets={sets} onOpenWorkout={openWorkout} /> : null}
      {screen === "progress" ? <ProgressPage days={days} workoutExercises={workoutExercises} sets={sets} exercises={exercises} /> : null}
      {screen === "settings" ? <SettingsPage settings={settings} /> : null}
    </Layout>
  );
}
