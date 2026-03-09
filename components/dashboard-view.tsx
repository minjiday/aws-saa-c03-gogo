"use client";

import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { MetricCard } from "@/components/metric-card";
import { ServiceBadge } from "@/components/service-badge";
import { useStudy } from "@/components/study-provider";
import { buildDashboardData } from "@/lib/analytics";

export function DashboardView() {
  const { ready, questions, questionStates, attempts, meta, startNewCycle, resetProgress } = useStudy();

  if (!ready) {
    return <EmptyState title="학습 데이터를 불러오는 중입니다" description="IndexedDB에서 문제 풀과 학습 기록을 읽고 있습니다." />;
  }

  const dashboard = buildDashboardData(questions, questionStates, attempts, meta);

  return (
    <div className="grid gap-5">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="전체 문제 수" value={`${dashboard.totalQuestions}`} hint="내장 + 가져온 문제 풀" tone="accent" />
        <MetricCard label="푼 문제 수" value={`${dashboard.solvedInCycle}`} hint={`${dashboard.cycleRate}% 진행`} />
        <MetricCard label="미풀이 문제" value={`${dashboard.unseenCount}`} hint="다음 출제 1순위" />
        <MetricCard label="오늘 복습 대상" value={`${dashboard.reviewDue}`} hint="SRS due 문제" tone="danger" />
        <MetricCard label="북마크 수" value={`${dashboard.stats.bookmarkedCount}`} hint="정답 문제도 포함" />
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <article className="panel px-6 py-6">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-teal-700">Progress</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">회독 관리와 다음 행동</h2>
          <div className="mt-4 rounded-[28px] bg-slate-950 px-5 py-5 text-white">
            <p className="text-sm text-white/70">
              {dashboard.cycleComplete
                ? "현재 문제 풀 1회독이 완료되었습니다. 이제 복습 중심 회독으로 전환할 수 있습니다."
                : "아직 안 푼 문제가 우선 출제됩니다. 출퇴근길에는 학습 모드에서 계속 풀기만 해도 됩니다."}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/quiz" className="rounded-2xl bg-teal-500 px-4 py-3 text-sm font-semibold text-white">
                학습 모드 시작
              </Link>
              <Link href="/exam" className="rounded-2xl bg-white/10 px-4 py-3 text-sm font-semibold text-white">
                시험 모드 세션
              </Link>
              <Link href="/review?mode=due" className="rounded-2xl bg-white/10 px-4 py-3 text-sm font-semibold text-white">
                오늘 복습 보기
              </Link>
              {dashboard.cycleComplete ? (
                <button type="button" onClick={() => void startNewCycle()} className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-950">
                  2회독 시작
                </button>
              ) : null}
              <button type="button" onClick={() => void resetProgress()} className="rounded-2xl border border-white/15 px-4 py-3 text-sm font-semibold text-white/85">
                전체 진행도 리셋
              </button>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <Link href="/review?mode=wrong" className="rounded-[24px] bg-rose-50 px-4 py-4 text-sm font-semibold text-rose-700">
              오답만 회독
            </Link>
            <Link href="/review?mode=bookmarked" className="rounded-[24px] bg-amber-50 px-4 py-4 text-sm font-semibold text-amber-700">
              스크랩만 회독
            </Link>
            <Link href="/review?mode=all" className="rounded-[24px] bg-sky-50 px-4 py-4 text-sm font-semibold text-sky-700">
              전체 복습 탐색
            </Link>
          </div>
        </article>

        <article className="panel px-6 py-6">
          <h2 className="section-title">약한 영역 TOP 5</h2>
          <div className="mt-4 space-y-3">
            {dashboard.weakServices.length === 0 ? (
              <EmptyState title="아직 약점 데이터가 없습니다" description="문제를 몇 개만 풀면 자주 틀리는 서비스와 도메인이 자동 집계됩니다." />
            ) : (
              dashboard.weakServices.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between rounded-[22px] bg-slate-50 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white text-sm font-semibold text-slate-700">{index + 1}</span>
                    <p className="font-semibold text-slate-900">{item.name}</p>
                  </div>
                  <span className="chip">{item.count}회</span>
                </div>
              ))
            )}
          </div>
        </article>
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        <article className="panel px-5 py-5">
          <h3 className="section-title">최근 상승 중인 영역</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {dashboard.risingAreas.length === 0 ? (
              <span className="chip">최근 7일 오답 급증 영역 없음</span>
            ) : (
              dashboard.risingAreas.map((item) => <span key={item.name} className="chip">{item.name} +{item.count}</span>)
            )}
          </div>
        </article>
        <article className="panel px-5 py-5">
          <h3 className="section-title">복습이 필요한 영역</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {dashboard.reviewAreas.length === 0 ? (
              <span className="chip">오늘 due 문제 없음</span>
            ) : (
              dashboard.reviewAreas.map((item) => <span key={item.name} className="chip">{item.name} {item.count}</span>)
            )}
          </div>
        </article>
        <article className="panel px-5 py-5">
          <h3 className="section-title">자주 헷갈리는 비교 개념</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {dashboard.confusingComparisons.length === 0 ? (
              <span className="chip">비교 개념 데이터 없음</span>
            ) : (
              dashboard.confusingComparisons.map((item) => <span key={item.name} className="chip">{item.name}</span>)
            )}
          </div>
        </article>
      </section>

      <section className="panel px-6 py-6">
        <h2 className="section-title">도메인 분포</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {dashboard.weakDomains.map((item) => (
            <ServiceBadge key={item.name} service={`${item.name} ${item.count}`} />
          ))}
        </div>
      </section>
    </div>
  );
}
