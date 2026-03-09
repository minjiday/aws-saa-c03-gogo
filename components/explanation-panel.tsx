"use client";

import type { Question } from "@/types/exam";

export function ExplanationPanel({
  question,
  isCorrect,
  wrongChoiceReason,
}: {
  question: Question;
  isCorrect: boolean;
  wrongChoiceReason?: string;
}) {
  return (
    <section className="mt-6 rounded-[28px] bg-slate-950 px-5 py-5 text-slate-50">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`chip-strong ${isCorrect ? "bg-emerald-500" : "bg-rose-500"}`}>
          {isCorrect ? "정답 해설" : "오답 해설"}
        </span>
        {question.trapKeywords?.slice(0, 3).map((keyword) => (
          <span key={keyword} className="rounded-full border border-white/15 px-3 py-1 text-xs font-semibold text-white/80">
            {keyword}
          </span>
        ))}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <article className="rounded-[24px] bg-white/5 p-4">
          <p className="text-sm font-semibold text-white">1. 왜 정답인지</p>
          <p className="mt-2 text-sm leading-6 text-slate-200">{question.explanation.correctReason}</p>
        </article>
        <article className="rounded-[24px] bg-white/5 p-4">
          <p className="text-sm font-semibold text-white">2. 왜 헷갈리는지</p>
          <p className="mt-2 text-sm leading-6 text-slate-200">{wrongChoiceReason || question.explanation.pitfall || "함정 키워드에 흔들리지 않는 연습이 필요합니다."}</p>
        </article>
        <article className="rounded-[24px] bg-white/5 p-4">
          <p className="text-sm font-semibold text-white">3. 시험장 키워드</p>
          <p className="mt-2 text-sm leading-6 text-slate-200">{question.explanation.summary}</p>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-teal-200">{question.keywords.join(" / ")}</p>
        </article>
        <article className="rounded-[24px] bg-white/5 p-4">
          <p className="text-sm font-semibold text-white">4. 유사 개념 차이</p>
          <p className="mt-2 text-sm leading-6 text-slate-200">
            {(question.explanation.compare ?? []).join(", ") || "해당 문제는 단일 서비스 판단형입니다."}
          </p>
          <p className="mt-2 text-sm leading-6 text-teal-100">{question.explanation.memoryTip}</p>
        </article>
      </div>
    </section>
  );
}
