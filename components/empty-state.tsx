"use client";

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="panel px-5 py-6 text-center">
      <p className="text-lg font-semibold text-slate-900">{title}</p>
      <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );
}
