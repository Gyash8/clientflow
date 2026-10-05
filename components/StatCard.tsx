type StatCardProps = {
  title: string;
  value: number;
};

export default function StatCard({ title, value }: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm transition-shadow hover:border-slate-300 hover:shadow-md">
      <p className="text-sm font-medium text-slate-500">{title}</p>

      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
        {value}
      </h2>

      <p className="mt-1 text-xs text-slate-400">
        Current pipeline
      </p>
    </div>
  );
}