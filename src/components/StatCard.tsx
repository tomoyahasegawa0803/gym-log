type Props = {
  label: string;
  value: string | number;
  sub?: string;
};

export function StatCard({ label, value, sub }: Props) {
  return (
    <div className="panel p-4">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-bold text-white">{value}</p>
      {sub ? <p className="mt-1 text-xs text-slate-400">{sub}</p> : null}
    </div>
  );
}
