import { BarChart3, CalendarDays, ClipboardCopy, Dumbbell, Home, Settings } from "lucide-react";
import type { ReactNode } from "react";
import type { Screen } from "../types";

const nav = [
  { screen: "dashboard", label: "ホーム", icon: Home },
  { screen: "calendar", label: "カレンダー", icon: CalendarDays },
  { screen: "workout", label: "記録", icon: Dumbbell },
  { screen: "copy", label: "コピー", icon: ClipboardCopy },
  { screen: "progress", label: "グラフ", icon: BarChart3 },
  { screen: "settings", label: "設定", icon: Settings }
] as const;

type Props = {
  current: Screen;
  title: string;
  children: ReactNode;
  onNavigate: (screen: Screen) => void;
};

export function Layout({ current, title, children, onNavigate }: Props) {
  return (
    <div className="mx-auto min-h-screen max-w-md safe-page">
      <header className="sticky top-0 z-20 -mx-1 bg-slate-900/80 px-4 pb-3 pt-2 backdrop-blur">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">Gym Log</p>
        <h1 className="mt-1 text-2xl font-bold text-white">{title}</h1>
      </header>
      <main className="space-y-4 px-4 py-3">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-slate-950/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 backdrop-blur">
        <div className="mx-auto grid max-w-md grid-cols-6 gap-1">
          {nav.map(({ screen, label, icon: Icon }) => {
            const active = current === screen;
            return (
              <button
                key={screen}
                type="button"
                className={`flex min-h-14 flex-col items-center justify-center rounded-lg text-[11px] font-semibold ${
                  active ? "bg-emerald-500 text-slate-950" : "text-slate-300"
                }`}
                onClick={() => onNavigate(screen)}
                aria-label={label}
              >
                <Icon size={20} aria-hidden />
                <span className="mt-1 leading-none">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
