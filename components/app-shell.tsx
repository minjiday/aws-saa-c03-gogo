"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const navItems = [
  { href: "/", label: "대시보드" },
  { href: "/quiz", label: "문제풀이" },
  { href: "/review", label: "오답노트" },
  { href: "/keywords", label: "키워드" },
  { href: "/summary", label: "오늘요약" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 pb-28 pt-5 sm:px-6">
      <header className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">AWS SAA-C03 Sprint</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            한 달 합격용 실전 학습 앱
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            출퇴근길에는 빠르게 풀고, 집에서는 오늘 배운 AWS 패턴을 짧게 정리하는 흐름에 맞춰 설계했습니다.
          </p>
        </div>
        <div className="hidden rounded-[24px] border border-white/80 bg-white/75 px-4 py-3 text-right shadow-panel md:block">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Focus</p>
          <p className="mt-2 text-sm font-semibold text-slate-900">문제 풀이 → 해설 → 오답 반복</p>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200/80 bg-white/95 px-3 py-3 backdrop-blur">
        <div className="mx-auto grid max-w-4xl grid-cols-5 gap-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-2xl px-2 py-3 text-center text-xs font-semibold transition ${
                  isActive ? "bg-accent text-white shadow-panel" : "bg-slate-100 text-slate-600"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
