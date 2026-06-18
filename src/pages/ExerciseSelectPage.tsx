import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { db, uid } from "../db";
import { bodyPartLabels, equipmentLabels } from "../lib/labels";
import type { BodyPart, EquipmentType, Exercise } from "../types";

const bodyParts: Array<BodyPart | "all"> = ["all", "chest", "back", "legs", "shoulders", "arms", "core", "cardio", "other"];

type Props = {
  exercises: Exercise[];
  onSelect: (exercise: Exercise) => void;
};

export function ExerciseSelectPage({ exercises, onSelect }: Props) {
  const [part, setPart] = useState<BodyPart | "all">("all");
  const [query, setQuery] = useState("");
  const [customName, setCustomName] = useState("");
  const [customPart, setCustomPart] = useState<BodyPart>("other");
  const [customEquipment, setCustomEquipment] = useState<EquipmentType>("other");

  const filtered = useMemo(() => {
    return exercises
      .filter((exercise) => part === "all" || exercise.bodyPart === part)
      .filter((exercise) => exercise.name.toLowerCase().includes(query.trim().toLowerCase()))
      .sort((a, b) => a.bodyPart.localeCompare(b.bodyPart) || a.name.localeCompare(b.name, "ja"));
  }, [exercises, part, query]);

  async function addCustomExercise() {
    const name = customName.trim();
    if (!name) return;
    const exercise: Exercise = {
      id: uid("exercise"),
      name,
      bodyPart: customPart,
      equipmentType: customEquipment,
      isCustom: true
    };
    await db.exercises.add(exercise);
    setCustomName("");
    onSelect(exercise);
  }

  return (
    <section className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {bodyParts.map((item) => (
          <button
            key={item}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${
              part === item ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-slate-200"
            }`}
            type="button"
            onClick={() => setPart(item)}
          >
            {item === "all" ? "すべて" : bodyPartLabels[item]}
          </button>
        ))}
      </div>

      <label className="relative block">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
        <input className="field pl-10" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="種目名で検索" />
      </label>

      <div className="space-y-2">
        {filtered.map((exercise) => (
          <button key={exercise.id} className="panel w-full p-4 text-left" type="button" onClick={() => onSelect(exercise)}>
            <span className="block font-semibold text-white">{exercise.name}</span>
            <span className="mt-1 block text-sm text-slate-400">
              {bodyPartLabels[exercise.bodyPart]}・{equipmentLabels[exercise.equipmentType]}
              {exercise.isCustom ? "・カスタム" : ""}
            </span>
          </button>
        ))}
      </div>

      <div className="panel space-y-3 p-4">
        <h2 className="font-bold">カスタム種目を追加</h2>
        <input className="field" value={customName} onChange={(event) => setCustomName(event.target.value)} placeholder="例: ハックスクワット" />
        <div className="grid grid-cols-2 gap-2">
          <select className="field" value={customPart} onChange={(event) => setCustomPart(event.target.value as BodyPart)}>
            {(bodyParts.filter((item) => item !== "all") as BodyPart[]).map((item) => (
              <option key={item} value={item}>
                {bodyPartLabels[item]}
              </option>
            ))}
          </select>
          <select className="field" value={customEquipment} onChange={(event) => setCustomEquipment(event.target.value as EquipmentType)}>
            {(Object.keys(equipmentLabels) as EquipmentType[]).map((item) => (
              <option key={item} value={item}>
                {equipmentLabels[item]}
              </option>
            ))}
          </select>
        </div>
        <button className="btn-primary w-full" type="button" onClick={addCustomExercise}>
          追加して選ぶ
        </button>
      </div>
    </section>
  );
}
