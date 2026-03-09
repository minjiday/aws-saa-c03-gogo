"use client";

import { EmptyState } from "@/components/empty-state";
import { useStudy } from "@/components/study-provider";
import { buildKeywordCards } from "@/lib/analytics";

export function KeywordsView() {
  const { ready, questions, questionStates } = useStudy();

  if (!ready) {
    return <EmptyState title="키워드 카드를 준비하는 중입니다" description="틀린 문제와 스크랩 문제에서 우선순위를 계산하고 있습니다." />;
  }

  const cards = buildKeywordCards(questions, questionStates);

  return (
    <div className="grid gap-5">
      <section className="panel px-6 py-6">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-teal-700">Keyword Drill</p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">시험형 키워드와 비교 포인트 반복</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">정답 키워드, 함정 키워드, 유사 서비스 비교를 한 장씩 빠르게 훑도록 구성했습니다.</p>
      </section>

      {cards.length === 0 ? (
        <EmptyState title="아직 개인화 카드가 없습니다" description="문제를 풀거나 스크랩하면 카드가 자동으로 개인화됩니다." />
      ) : (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
            <article key={card.id} className="panel px-5 py-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{card.service}</p>
              <p className="mt-4 text-lg font-semibold tracking-tight text-slate-950">{card.keyword}</p>
              <div className="mt-4 rounded-[24px] bg-emerald-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">정답 키워드</p>
                <p className="mt-2 text-sm leading-6 text-emerald-900">{card.answerKeyword}</p>
              </div>
              <div className="mt-3 rounded-[24px] bg-rose-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-700">함정 키워드</p>
                <p className="mt-2 text-sm leading-6 text-rose-900">{card.trapKeyword}</p>
              </div>
              <div className="mt-3 rounded-[24px] bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">유사 비교</p>
                <p className="mt-2 text-sm leading-6 text-slate-700">{card.compare}</p>
                <p className="mt-3 text-sm leading-6 text-slate-700">{card.memoryTip}</p>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
