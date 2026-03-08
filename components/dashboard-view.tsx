"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { MetricCard } from "@/components/metric-card";
import { ServiceBadge } from "@/components/service-badge";
import { questions } from "@/lib/questions";
import { loadStudyState } from "@/lib/storage";
import { buildDashboardSummary, getRecommendedQuestion, getReviewItems } from "@/lib/stats";
import type { AttemptRecord } from "@/types/exam";

export function DashboardView() {
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);

  useEffect(() => {
    const state = loadStudyState();
    setAttempts(state.attempts);
  }, []);

  const summary = buildDashboardSummary(attempts);
  const todayCorrect = summary.todayAttempts.filter((attempt) => attempt.isCorrect).length;
  const todayWrong = summary.todayAttempts.length - todayCorrect;
  const recommended = getRecommendedQuestion(attempts);
  const reviewItems = getReviewItems(attempts).slice(0, 3);

  return (
    <div className="grid gap-5">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="오늘 학습 요약"
          value={`${summary.todayAttempts.length}문제`}
          hint={`맞음 ${todayCorrect} / 틀림 ${todayWrong}`}
          tone="accent"
        />
        <MetricCard
          label="누적 문제 수"
          value={`${summary.totalAttempts}`}
          hint={`전체 ${questions.length}문항 중 풀이 기록`}
        />
        <MetricCard label="정답률" value={`${summary.accuracy}%`} hint={`${summary.correctCount}개 정답`} />
        <MetricCard label="오답 수" value={`${summary.incorrectCount}`} hint="최근 약점 복습 우선" tone="danger" />
      </section>

      <section className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <article className="panel px-6 py-6">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Today Pick</p>
          <h2 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">오늘의 추천 문제</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            오답이 쌓인 서비스와 아직 안 푼 문제를 같이 반영해서 추천합니다.
          </p>

          <div className="mt-5 rounded-[28px] bg-slate-50 p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip-strong bg-slate-900">{recommended.difficulty}</span>
              {recommended.services.map((service) => (
                <ServiceBadge key={service} service={service} />
              ))}
            </div>
            <p className="mt-4 text-lg font-semibold leading-8 tracking-tight text-slate-900">
              {recommended.question}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {recommended.keywords.map((keyword) => (
                <span key={keyword} className="chip">
                  {keyword}
                </span>
              ))}
            </div>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/quiz?questionId=${recommended.id}`}
                className="rounded-2xl bg-accent px-5 py-4 text-center text-sm font-semibold text-white"
              >
                추천 문제 시작
              </Link>
              <Link
                href="/summary"
                className="rounded-2xl border border-slate-200 bg-white px-5 py-4 text-center text-sm font-semibold text-slate-700"
              >
                오늘 복습 요약 보기
              </Link>
            </div>
          </div>
        </article>

        <article className="panel px-6 py-6">
          <h2 className="section-title">자주 틀리는 서비스 TOP 5</h2>
          <div className="mt-4 space-y-3">
            {summary.weakServices.length === 0 ? (
              <EmptyState
                title="아직 약점 데이터가 없습니다"
                description="몇 문제만 풀면 어떤 AWS 서비스가 약한지 바로 보이기 시작합니다."
              />
            ) : (
              summary.weakServices.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white text-sm font-semibold text-slate-600">
                      {index + 1}
                    </span>
                    <p className="font-semibold text-slate-900">{item.name}</p>
                  </div>
                  <span className="chip">{item.count}회</span>
                </div>
              ))
            )}
          </div>
        </article>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <article className="panel px-6 py-6">
          <h2 className="section-title">오늘 반복할 키워드</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {summary.topKeywords.length === 0
              ? ["전역 캐싱", "팬아웃", "Multi-AZ", "NAT 게이트웨이", "IAM 역할"].map((keyword) => (
                  <span key={keyword} className="chip">
                    {keyword}
                  </span>
                ))
              : summary.topKeywords.map((item) => (
                  <span key={item.name} className="chip">
                    {item.name} {item.count}
                  </span>
                ))}
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-600">
            키워드는 맞고 틀린 문제에 모두 누적되지만, 오답에서 더 높은 가중치로 반복 노출됩니다.
          </p>
          <Link
            href="/keywords"
            className="mt-5 inline-flex rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white"
          >
            키워드 암기 화면으로
          </Link>
        </article>

        <article className="panel px-6 py-6">
          <h2 className="section-title">최근 오답</h2>
          <div className="mt-4 space-y-3">
            {reviewItems.length === 0 ? (
              <EmptyState
                title="오답노트가 비어 있습니다"
                description="문제를 풀기 시작하면 최근에 틀린 문제부터 자동으로 정리됩니다."
              />
            ) : (
              reviewItems.map((item) => (
                <Link
                  key={item.question.id}
                  href={`/quiz?questionId=${item.question.id}`}
                  className="block rounded-[24px] bg-slate-50 p-4"
                >
                  <p className="text-sm font-semibold text-slate-900">{item.question.question}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.question.services.map((service) => (
                      <ServiceBadge key={service} service={service} />
                    ))}
                  </div>
                </Link>
              ))
            )}
          </div>
        </article>
      </section>
    </div>
  );
}
