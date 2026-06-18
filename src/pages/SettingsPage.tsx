import { Download, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { clearAllData, db, exportBackup, importBackup } from "../db";
import type { AppSetting } from "../types";

type Props = {
  settings: AppSetting[];
};

export function SettingsPage({ settings }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const lastBackup = settings.find((item) => item.key === "lastBackupAt")?.value;

  async function downloadBackup() {
    const json = await exportBackup();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `gym-log-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage("バックアップを書き出しました。");
  }

  async function handleImport(file?: File) {
    if (!file) return;
    try {
      await importBackup(await file.text());
      setMessage("バックアップを復元しました。");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "復元に失敗しました。");
    }
  }

  async function handleClear() {
    const ok = window.confirm("全ての記録を削除します。バックアップ済みですか？");
    if (!ok) return;
    await clearAllData();
    setMessage("全データを削除しました。");
  }

  return (
    <section className="space-y-4">
      <div className="panel space-y-3 p-4">
        <p className="text-sm text-slate-400">最後にバックアップした日時</p>
        <p className="text-lg font-bold text-white">{lastBackup ? new Date(lastBackup).toLocaleString("ja-JP") : "まだありません"}</p>
      </div>

      <button className="btn-primary w-full" type="button" onClick={downloadBackup}>
        <Download size={20} />
        JSONバックアップを書き出す
      </button>

      <button className="btn-secondary w-full" type="button" onClick={() => inputRef.current?.click()}>
        <Upload size={20} />
        JSONバックアップを読み込む
      </button>
      <input ref={inputRef} className="hidden" type="file" accept="application/json,.json" onChange={(event) => handleImport(event.target.files?.[0])} />

      <button className="btn-danger w-full" type="button" onClick={handleClear}>
        <Trash2 size={20} />
        全データ削除
      </button>

      {message ? <div className="panel p-4 text-center text-sm text-emerald-200">{message}</div> : null}
      <p className="px-1 text-sm leading-6 text-slate-400">
        iPhone内のPWAストレージはOSの判断で消える可能性があります。大事な記録は定期的にJSONバックアップしてください。
      </p>
    </section>
  );
}
