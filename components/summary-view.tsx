"use client";

import { useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { MetricCard } from "@/components/metric-card";
import { useStudy } from "@/components/study-provider";
import { buildShareText, buildTodaySummary } from "@/lib/analytics";

export function SummaryView() {
  const { ready, questions, questionStates, attempts } = useStudy();
  const [copied, setCopied] = useState(false);

  if (!ready) {
    return <EmptyState title="오늘 요약을 만드는 중입니다" description="오늘 푼 문제와 복습 예약 상태를 모으고 있습니다." />;
  }

  const summary = buildTodaySummary(questions, questionStates, attempts);
  const shareText = buildShareText(questions, questionStates, attempts);

  if (summary.attempts === 0) {
    return <EmptyState title="오늘 학습 기록이 없습니다" description="오늘 문제를 풀면 맞은 수, 틀린 수, 키워드, 내일 복습 대상이 자동으로 요약됩니다." />;
  }

  return (
    <div className="grid gap-5">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="오늘 푼 문제 수" value={`${summary.attempts}`} hint="출퇴근 포함 전체 풀이" tone="accent" />
        <MetricCard label="정답 수" value={`${summary.correct}`} hint="오늘 맞은 문제" />
        <MetricCard label="오답 수" value={`${summary.wrong}`} hint="오늘 밤 복습 우선" tone="danger" />
        <MetricCard label="주요 서비스" value={summary.topServices[0]?.name ?? "없음"} hint="가장 많이 나온 서비스" />
        <MetricCard label="내일 복습 대상" value={`${summary.dueTomorrow}`} hint="due 기준" />
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        <article className="panel px-5 py-5">
          <h2 className="section-title">오늘 자주 나온 AWS 서비스</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {summary.topServices.map((item) => (
              <span key={item.name} className="chip">
                {item.name} {item.count}
              </span>
            ))}
          </div>
        </article>
        <article className="panel px-5 py-5">
          <h2 className="section-title">오늘 새로 이해한 키워드</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {summary.newKeywords.map((item) => (
              <span key={item.name} className="chip">
                {item.name}
              </span>
            ))}
          </div>
        </article>
        <article className="panel px-5 py-5">
          <h2 className="section-title">가장 헷갈린 포인트</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {summary.confusingPoints.length === 0 ? (
              <span className="chip">오늘은 비교 함정이 크지 않았음</span>
            ) : (
              summary.confusingPoints.map((item) => <span key={item.name} className="chip">{item.name}</span>)
            )}
          </div>
        </article>
      </section>

      <section className="panel px-6 py-6">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-teal-700">Copy Summary</p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">공유용 한 줄 요약</h2>
        <div className="mt-4 rounded-[28px] bg-slate-950 px-5 py-5 text-white">
          <p className="text-sm leading-7 text-white/90">{shareText}</p>
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(shareText);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1500);
            }}
            className="mt-4 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-950"
          >
            {copied ? "복사 완료" : "복붙용 텍스트 복사"}
          </button>
        </div>
      </section>
    </div>
  );
}
