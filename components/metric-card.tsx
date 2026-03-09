"use client";

export function MetricCard({
  label,
  value,
  hint,
  tone = "neutral",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "neutral" | "accent" | "danger";
}) {
  const toneClass =
    tone === "accent"
      ? "from-teal-600 to-cyan-600 text-white"
      : tone === "danger"
        ? "from-rose-600 to-orange-500 text-white"
        : "from-white to-slate-50 text-slate-900";

  return (
    <article className={`rounded-[28px] bg-gradient-to-br px-5 py-5 shadow-panel ${toneClass}`}>
      <p className={`text-xs font-semibold uppercase tracking-[0.22em] ${tone === "neutral" ? "text-slate-500" : "text-white/80"}`}>
        {label}
      </p>
      <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
      {hint ? <p className={`mt-2 text-sm ${tone === "neutral" ? "text-slate-600" : "text-white/85"}`}>{hint}</p> : null}
    </article>
  );
}
