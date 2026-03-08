"use client";

import { useEffect, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { MetricCard } from "@/components/metric-card";
import { loadStudyState } from "@/lib/storage";
import { getTodayAttempts, getTodayConfusingConcept, getTodayNewServices, rankKeywords } from "@/lib/stats";
import type { AttemptRecord } from "@/types/exam";

export function SummaryView() {
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);

  useEffect(() => {
    const state = loadStudyState();
    setAttempts(state.attempts);
  }, []);

  const todayAttempts = getTodayAttempts(attempts);
  const todayCorrect = todayAttempts.filter((attempt) => attempt.isCorrect).length;
  const todayWrong = todayAttempts.length - todayCorrect;
  const todayKeywords = rankKeywords(todayAttempts, 8);
  const newServices = getTodayNewServices(attempts);
  const confusingConcept = getTodayConfusingConcept(attempts);

  return (
    <div className="grid gap-5">
      <section className="panel px-6 py-6">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Today Recap</p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">남자친구와 공유하기 좋은 오늘 공부 요약</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          오늘 푼 문제와 헷갈린 AWS 개념을 카드 형태로 압축했습니다. 집에서는 이 화면만 열어도 빠르게 복습할 수 있습니다.
        </p>
      </section>

      {todayAttempts.length === 0 ? (
        <EmptyState
          title="오늘 학습 기록이 없습니다"
          description="오늘 문제를 풀기 시작하면 이 화면에 정답 수, 새 서비스, 핵심 키워드가 자동으로 쌓입니다."
        />
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="오늘 푼 문제 수" value={`${todayAttempts.length}`} hint="출퇴근길 풀이 기록 기준" tone="accent" />
            <MetricCard label="맞은 문제 수" value={`${todayCorrect}`} hint="오늘 정답 처리된 문항" />
            <MetricCard label="틀린 문제 수" value={`${todayWrong}`} hint="저녁 복습 우선 대상" tone="danger" />
            <MetricCard label="가장 헷갈린 개념" value={confusingConcept} hint="오답 가중치 기준" />
          </section>

          <section className="grid gap-5 lg:grid-cols-3">
            <article className="panel px-5 py-5 lg:col-span-1">
              <h3 className="section-title">오늘 새로 익힌 AWS 서비스</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {newServices.length === 0 ? (
                  <span className="chip">오늘 새로 등장한 서비스 없음</span>
                ) : (
                  newServices.map((service) => (
                    <span key={service} className="chip">
                      {service}
                    </span>
                  ))
                )}
              </div>
            </article>

            <article className="panel px-5 py-5 lg:col-span-1">
              <h3 className="section-title">오늘의 핵심 키워드</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {todayKeywords.map((item) => (
                  <span key={item.name} className="chip">
                    {item.name} {item.count}
                  </span>
                ))}
              </div>
            </article>

            <article className="panel px-5 py-5 lg:col-span-1">
              <h3 className="section-title">한 줄 복습</h3>
              <div className="mt-4 rounded-[24px] bg-slate-50 p-4 text-sm leading-7 text-slate-700">
                오늘은 총 {todayAttempts.length}문제를 풀었고 {todayWrong}문제가 복습 대상으로 남았습니다. 특히{" "}
                <span className="font-semibold text-slate-900">{confusingConcept}</span> 관련 개념이 가장 헷갈렸습니다.
                저녁에는 오답노트와 키워드 카드만 빠르게 훑어도 충분합니다.
              </div>
            </article>
          </section>
        </>
      )}
    </div>
  );
}
