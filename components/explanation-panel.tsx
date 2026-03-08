"use client";

import { getServiceDescription } from "@/lib/stats";
import type { Question } from "@/types/exam";

const optionLabel = ["A", "B", "C", "D", "E"];

export function ExplanationPanel({
  question,
  isCorrect,
}: {
  question: Question;
  isCorrect: boolean;
}) {
  return (
    <section
      className={`panel mt-5 border px-5 py-5 ${
        isCorrect ? "border-emerald-200 bg-emerald-50/70" : "border-rose-200 bg-rose-50/70"
      }`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className={`chip-strong ${isCorrect ? "bg-emerald-600" : "bg-rose-600"}`}>
          {isCorrect ? "정답" : "오답"}
        </span>
        <p className="text-sm font-semibold text-slate-800">
          정답:{" "}
          {question.answers
            .map((answer) => `${optionLabel[answer]}. ${question.options[answer]}`)
            .join(" / ")}
        </p>
      </div>

      <div className="mt-5 grid gap-4">
        <article className="rounded-3xl bg-white/80 p-4">
          <p className="text-sm font-semibold text-slate-900">왜 정답인가</p>
          <p className="mt-2 text-sm leading-6 text-slate-700">{question.explanation.correctReason}</p>
        </article>

        <article className="rounded-3xl bg-white/80 p-4">
          <p className="text-sm font-semibold text-slate-900">왜 오답인가</p>
          <ul className="mt-2 space-y-2 text-sm leading-6 text-slate-700">
            {question.explanation.wrongReasons.map((reason) => (
              <li key={reason} className="rounded-2xl bg-slate-50 px-3 py-2">
                {reason}
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-3xl bg-white/80 p-4">
          <p className="text-sm font-semibold text-slate-900">핵심 요약</p>
          <p className="mt-2 text-sm leading-6 text-slate-700">{question.explanation.summary}</p>
        </article>

        <article className="rounded-3xl bg-white/80 p-4">
          <p className="text-sm font-semibold text-slate-900">핵심 키워드</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {question.keywords.map((keyword) => (
              <span key={keyword} className="chip">
                {keyword}
              </span>
            ))}
          </div>
        </article>

        <article className="rounded-3xl bg-white/80 p-4">
          <p className="text-sm font-semibold text-slate-900">관련 AWS 서비스 한 줄 요약</p>
          <div className="mt-3 space-y-2">
            {question.services.map((service) => (
              <div key={service} className="rounded-2xl bg-slate-50 px-3 py-3 text-sm text-slate-700">
                <span className="mr-2 font-semibold text-slate-900">{service}</span>
                {getServiceDescription(service)}
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-3xl bg-white/80 p-4">
          <p className="text-sm font-semibold text-slate-900">암기 포인트</p>
          <p className="mt-2 text-sm leading-6 text-slate-700">{question.explanation.memoryTip}</p>
        </article>

        {question.explanation.compare && question.explanation.compare.length > 0 ? (
          <article className="rounded-3xl bg-white/80 p-4">
            <p className="text-sm font-semibold text-slate-900">헷갈리는 유사 서비스 비교</p>
            <ul className="mt-2 space-y-2 text-sm leading-6 text-slate-700">
              {question.explanation.compare.map((item) => (
                <li key={item} className="rounded-2xl bg-slate-50 px-3 py-2">
                  {item}
                </li>
              ))}
            </ul>
          </article>
        ) : null}
      </div>
    </section>
  );
}
