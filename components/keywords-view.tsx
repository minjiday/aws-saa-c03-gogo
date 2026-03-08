"use client";

import { useEffect, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { loadStudyState } from "@/lib/storage";
import { getKeywordCardsForDisplay, rankKeywords } from "@/lib/stats";
import type { AttemptRecord } from "@/types/exam";

export function KeywordsView() {
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);

  useEffect(() => {
    const state = loadStudyState();
    setAttempts(state.attempts);
  }, []);

  const cards = getKeywordCardsForDisplay(attempts);
  const topKeywords = rankKeywords(attempts, 12);

  return (
    <div className="grid gap-5">
      <section className="panel px-6 py-6">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Keyword Drill</p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">문제 풀이 중 반복 노출된 키워드</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          오답에서 많이 나온 키워드는 더 자주 위로 올라옵니다. 출퇴근길에는 카드만 빠르게 훑어도 패턴 복습이 됩니다.
        </p>
      </section>

      <section className="panel px-6 py-6">
        <h3 className="section-title">내가 많이 마주친 키워드</h3>
        {topKeywords.length === 0 ? (
          <EmptyState
            title="아직 개인화 키워드가 없습니다"
            description="먼저 몇 문제만 풀면 틀린 문제 중심으로 키워드가 자동 집계됩니다."
          />
        ) : (
          <div className="mt-4 flex flex-wrap gap-2">
            {topKeywords.map((item) => (
              <span key={item.name} className="chip">
                {item.name} {item.count}
              </span>
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <article key={`${card.service}-${card.trigger}`} className="panel px-5 py-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{card.service}</p>
            <p className="mt-4 text-lg font-semibold tracking-tight text-slate-900">{card.trigger}</p>
            <p className="mt-3 text-2xl font-semibold text-accent">{card.answer}</p>
            <p className="mt-3 text-sm leading-6 text-slate-600">{card.summary}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
