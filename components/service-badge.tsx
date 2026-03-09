"use client";

export function ServiceBadge({ service }: { service: string }) {
  return <span className="chip bg-white/70">{service}</span>;
}
