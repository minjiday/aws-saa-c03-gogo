"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { ServiceBadge } from "@/components/service-badge";
import { loadStudyState } from "@/lib/storage";
import { getReviewItems } from "@/lib/stats";
import type { AttemptRecord } from "@/types/exam";

export function ReviewView() {
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [serviceFilter, setServiceFilter] = useState("전체");

  useEffect(() => {
    const state = loadStudyState();
    setAttempts(state.attempts);
  }, []);

  const reviewItems = getReviewItems(attempts);
  const filters = ["전체", ...new Set(reviewItems.flatMap((item) => item.question.services))];
  const filteredItems =
    serviceFilter === "전체"
      ? reviewItems
      : reviewItems.filter((item) => item.question.services.includes(serviceFilter));

  return (
    <div className="grid gap-5">
      <section className="panel px-6 py-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Review Notebook</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">최근 오답부터 다시 보기</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              틀린 문제는 자동 저장되며, 마지막으로 틀린 시점을 기준으로 정렬됩니다.
            </p>
          </div>
          <div>
            <label htmlFor="service-filter" className="mb-2 block text-sm font-semibold text-slate-700">
              서비스 필터
            </label>
            <select
              id="service-filter"
              value={serviceFilter}
              onChange={(event) => setServiceFilter(event.target.value)}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
            >
              {filters.map((filter) => (
                <option key={filter} value={filter}>
                  {filter}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {filteredItems.length === 0 ? (
        <EmptyState
          title="조건에 맞는 오답이 없습니다"
          description="다른 서비스 필터를 고르거나 먼저 문제를 풀어 오답노트를 채워보세요."
        />
      ) : (
        <section className="grid gap-4">
          {filteredItems.map((item) => (
            <article key={item.question.id} className="panel px-5 py-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip-strong bg-rose-600">최근 오답</span>
                <span className="chip">{new Date(item.attempt.timestamp).toLocaleString("ko-KR")}</span>
              </div>

              <h3 className="mt-4 text-lg font-semibold leading-8 tracking-tight text-slate-900">
                {item.question.question}
              </h3>

              <div className="mt-4 flex flex-wrap gap-2">
                {item.question.services.map((service) => (
                  <ServiceBadge key={service} service={service} />
                ))}
              </div>

              <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
                <div className="rounded-[24px] bg-slate-50 p-4">
                  <p className="text-sm font-semibold text-slate-900">짧은 복습 포인트</p>
                  <p className="mt-2 text-sm leading-6 text-slate-700">{item.question.explanation.summary}</p>
                  <p className="mt-3 text-sm font-semibold text-slate-900">암기 포인트</p>
                  <p className="mt-2 text-sm leading-6 text-slate-700">{item.question.explanation.memoryTip}</p>
                </div>
                <div className="rounded-[24px] bg-slate-50 p-4">
                  <p className="text-sm font-semibold text-slate-900">핵심 키워드</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.question.keywords.map((keyword) => (
                      <span key={keyword} className="chip">
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Link
                  href={`/quiz?questionId=${item.question.id}`}
                  className="rounded-2xl bg-accent px-5 py-4 text-center text-sm font-semibold text-white"
                >
                  다시 풀기
                </Link>
                <Link
                  href="/keywords"
                  className="rounded-2xl border border-slate-200 bg-white px-5 py-4 text-center text-sm font-semibold text-slate-700"
                >
                  관련 키워드 복습
                </Link>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
