export type BodyPart =
  | "chest"
  | "back"
  | "legs"
  | "shoulders"
  | "arms"
  | "core"
  | "cardio"
  | "other";

export type EquipmentType =
  | "barbell"
  | "smith"
  | "machine"
  | "cable"
  | "dumbbell_pair"
  | "dumbbell_single"
  | "bodyweight"
  | "cardio_machine"
  | "other";

export type Mood = "very_good" | "good" | "normal" | "bad" | "very_bad";

export type Exercise = {
  id: string;
  name: string;
  bodyPart: BodyPart;
  equipmentType: EquipmentType;
  isCustom: boolean;
};

export type WorkoutDay = {
  id: string;
  date: string;
  bodyWeight?: number;
  durationMinutes?: number;
  mood?: Mood;
  fatigueLevel?: number;
  sorenessLevel?: number;
  memo?: string;
  createdAt: string;
  updatedAt: string;
};

export type WorkoutExercise = {
  id: string;
  workoutDayId: string;
  exerciseId: string;
  order: number;
  note?: string;
};

export type WorkoutSet = {
  id: string;
  workoutExerciseId: string;
  setNumber: number;
  weightKg?: number;
  reps?: number;
  distanceKm?: number;
  durationMinutes?: number;
  rpe?: number;
};

export type AppSetting = {
  key: string;
  value: string;
};

export type FullWorkoutExercise = WorkoutExercise & {
  exercise?: Exercise;
  sets: WorkoutSet[];
};

export type WorkoutBundle = {
  day: WorkoutDay;
  items: FullWorkoutExercise[];
};

export type Screen =
  | "dashboard"
  | "calendar"
  | "workout"
  | "exerciseSelect"
  | "copy"
  | "progress"
  | "settings";
