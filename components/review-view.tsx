"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { ServiceBadge } from "@/components/service-badge";
import { useStudy } from "@/components/study-provider";
import { filterReviewQuestions } from "@/lib/analytics";
import type { ReviewFilterMode } from "@/types/exam";

const filterModes: ReviewFilterMode[] = ["wrong", "bookmarked", "wrong+bookmarked", "due", "all"];

export function ReviewView({ initialMode = "wrong" }: { initialMode?: ReviewFilterMode }) {
  const { ready, questions, questionStates, getQuestionState } = useStudy();
  const [mode, setMode] = useState<ReviewFilterMode>(initialMode);
  const [services, setServices] = useState<string[]>([]);
  const [domains, setDomains] = useState<string[]>([]);
  const [difficulties, setDifficulties] = useState<string[]>([]);
  const [search, setSearch] = useState("");

  const serviceOptions = [...new Set(questions.flatMap((question) => question.services))];
  const domainOptions = [...new Set(questions.map((question) => question.domain))];

  const items = useMemo(
    () =>
      filterReviewQuestions(questions, questionStates, {
        mode,
        services,
        domains,
        difficulties,
        search,
      }),
    [difficulties, domains, mode, questionStates, questions, search, services],
  );

  function toggleValue(current: string[], value: string) {
    return current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
  }

  if (!ready) {
    return <EmptyState title="복습 목록을 불러오는 중입니다" description="오답, 스크랩, due 문제를 계산하고 있습니다." />;
  }

  return (
    <div className="grid gap-5">
      <section className="panel px-6 py-6">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-teal-700">Review</p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">오답, 스크랩, 복습 필요 문제 필터링</h2>
        <div className="mt-5 grid gap-4 lg:grid-cols-4">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="서비스명, 키워드, 문제 문장 검색"
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 lg:col-span-2"
          />
          <div className="flex flex-wrap gap-2 lg:col-span-2">
            {filterModes.map((filterMode) => (
              <button
                key={filterMode}
                type="button"
                onClick={() => setMode(filterMode)}
                className={`rounded-2xl px-4 py-3 text-sm font-semibold ${mode === filterMode ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-600"}`}
              >
                {filterMode}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">서비스</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {serviceOptions.map((service) => (
                <button
                  key={service}
                  type="button"
                  onClick={() => setServices((current) => toggleValue(current, service))}
                  className={`rounded-full px-3 py-2 text-xs font-semibold ${services.includes(service) ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-600"}`}
                >
                  {service}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">도메인</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {domainOptions.map((domain) => (
                <button
                  key={domain}
                  type="button"
                  onClick={() => setDomains((current) => toggleValue(current, domain))}
                  className={`rounded-full px-3 py-2 text-xs font-semibold ${domains.includes(domain) ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-600"}`}
                >
                  {domain}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">난이도</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {["easy", "medium", "hard"].map((difficulty) => (
                <button
                  key={difficulty}
                  type="button"
                  onClick={() => setDifficulties((current) => toggleValue(current, difficulty))}
                  className={`rounded-full px-3 py-2 text-xs font-semibold ${difficulties.includes(difficulty) ? "bg-amber-500 text-white" : "bg-slate-100 text-slate-600"}`}
                >
                  {difficulty}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {items.length === 0 ? (
        <EmptyState title="조건에 맞는 문제가 없습니다" description="필터를 완화하거나 먼저 학습 모드에서 문제를 더 풀어 보세요." />
      ) : (
        <section className="grid gap-4">
          {items.map((question) => {
            const state = getQuestionState(question.id);
            return (
              <article key={question.id} className="panel px-5 py-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="chip">{question.domain}</span>
                  <span className="chip">{question.difficulty}</span>
                  {state?.bookmarked ? <span className="chip bg-amber-50 text-amber-700">스크랩</span> : null}
                  {(state?.wrongCount ?? 0) > 0 ? <span className="chip bg-rose-50 text-rose-700">오답 {state?.wrongCount}</span> : null}
                  {state?.nextReviewAt ? <span className="chip">복습 {new Date(state.nextReviewAt).toLocaleDateString("ko-KR")}</span> : null}
                </div>

                <h3 className="mt-4 text-lg font-semibold leading-8 tracking-tight text-slate-950">{question.question}</h3>

                <div className="mt-4 flex flex-wrap gap-2">
                  {question.services.map((service) => (
                    <ServiceBadge key={service} service={service} />
                  ))}
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div className="rounded-[24px] bg-slate-50 p-4">
                    <p className="text-sm font-semibold text-slate-900">정답 키워드</p>
                    <p className="mt-2 text-sm leading-6 text-slate-700">{question.explanation.summary}</p>
                    <p className="mt-3 text-sm font-semibold text-slate-900">유사 비교</p>
                    <p className="mt-2 text-sm leading-6 text-slate-700">{(question.explanation.compare ?? []).join(", ") || "없음"}</p>
                  </div>
                  <div className="rounded-[24px] bg-slate-50 p-4">
                    <p className="text-sm font-semibold text-slate-900">스크랩 사유</p>
                    <p className="mt-2 text-sm leading-6 text-slate-700">{state?.bookmarkReason?.join(", ") || "선택되지 않음"}</p>
                    <p className="mt-3 text-sm font-semibold text-slate-900">암기 팁</p>
                    <p className="mt-2 text-sm leading-6 text-slate-700">{question.explanation.memoryTip}</p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Link href={`/quiz?questionId=${question.id}`} className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white">
                    다시 풀기
                  </Link>
                  <Link href="/keywords" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">
                    관련 키워드 보기
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
