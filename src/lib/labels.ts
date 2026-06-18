import type { BodyPart, EquipmentType, Mood } from "../types";

export const bodyPartLabels: Record<BodyPart, string> = {
  chest: "胸",
  back: "背中",
  legs: "脚",
  shoulders: "肩",
  arms: "腕",
  core: "体幹",
  cardio: "有酸素",
  other: "その他"
};

export const equipmentLabels: Record<EquipmentType, string> = {
  barbell: "バーベル",
  smith: "スミス",
  machine: "マシン",
  cable: "ケーブル",
  dumbbell_pair: "ダンベル2個",
  dumbbell_single: "ダンベル1個",
  bodyweight: "自重",
  cardio_machine: "有酸素マシン",
  other: "その他"
};

export const moodLabels: Record<Mood, string> = {
  very_good: "最高",
  good: "良い",
  normal: "普通",
  bad: "いまいち",
  very_bad: "しんどい"
};
