"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useStudy } from "@/components/study-provider";

const navItems = [
  { href: "/", label: "대시보드" },
  { href: "/quiz", label: "학습" },
  { href: "/exam", label: "시험" },
  { href: "/review", label: "복습" },
  { href: "/keywords", label: "키워드" },
  { href: "/summary", label: "요약" },
  { href: "/import", label: "가져오기" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { ready, questions, questionStates, meta } = useStudy();
  const solved = questionStates.filter((state) => state.cycleSolvedIn === meta.currentCycle).length;

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 pb-28 pt-4 sm:px-6">
      <header className="mb-6 rounded-[32px] border border-white/70 bg-white/80 px-5 py-5 shadow-panel backdrop-blur">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-teal-700">AWS SAA-C03 Repeat Coach</p>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
              한 달 합격 확률을 높이는 반복 학습 앱
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
              미풀이 문제 우선 출제, 오답 자동 복습, 시험형 키워드 반복, 회독 관리, 오프라인 복습까지 한 흐름으로 묶었습니다.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 rounded-[28px] bg-slate-950 px-4 py-4 text-white sm:min-w-[280px]">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-white/60">현재 회독</p>
              <p className="mt-2 text-xl font-semibold">{meta.currentCycle}회독</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-white/60">진행도</p>
              <p className="mt-2 text-xl font-semibold">{ready ? `${solved}/${questions.length}` : "로딩중"}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white/92 px-3 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`min-w-fit rounded-2xl px-4 py-3 text-xs font-semibold transition ${
                  isActive ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-600"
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
