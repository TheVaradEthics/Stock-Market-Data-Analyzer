type StatCardProps = {
  label: string;
  value: string;
  subtext?: string;
  tone?: "positive" | "negative" | "neutral";
};

export default function StatCard({
  label,
  value,
  subtext,
  tone = "neutral"
}: StatCardProps) {
  const toneClass =
    tone === "positive"
      ? "metric-positive"
      : tone === "negative"
        ? "metric-negative"
        : "metric-neutral";

  return (
    <div className="glass-card rounded-3xl p-5">
      <div className="text-sm text-slate-400">{label}</div>
      <div className={`mt-2 text-2xl font-bold ${toneClass}`}>{value}</div>
      {subtext ? <div className="mt-2 text-xs text-slate-500">{subtext}</div> : null}
    </div>
  );
}