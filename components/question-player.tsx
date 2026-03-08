"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ExplanationPanel } from "@/components/explanation-panel";
import { EmptyState } from "@/components/empty-state";
import { ServiceBadge } from "@/components/service-badge";
import { getQuestionIndex, isCorrectAnswer, questions } from "@/lib/questions";
import { loadStudyState, recordAttempt } from "@/lib/storage";
import { getRecommendedQuestion, getReviewItems } from "@/lib/stats";
import type { AttemptRecord, Question } from "@/types/exam";

const optionLabel = ["A", "B", "C", "D", "E"];

function toggleAnswer(current: number[], value: number, type: Question["type"]) {
  if (type === "single") {
    return [value];
  }

  if (current.includes(value)) {
    return current.filter((item) => item !== value);
  }

  return [...current, value].sort((left, right) => left - right);
}

function pickRandomQuestion(excludeIds: string[]) {
  const pool = questions.filter((question) => !excludeIds.includes(question.id));
  if (pool.length === 0) {
    return questions[0];
  }

  return pool[Math.floor(Math.random() * pool.length)];
}

export function QuestionPlayer({ requestedQuestionId }: { requestedQuestionId?: string }) {
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [lastCorrect, setLastCorrect] = useState(false);

  useEffect(() => {
    const state = loadStudyState();
    setAttempts(state.attempts);
    setCurrentQuestion(getRecommendedQuestion(state.attempts, requestedQuestionId));
  }, []);

  useEffect(() => {
    if (!requestedQuestionId) {
      return;
    }

    const state = loadStudyState();
    setAttempts(state.attempts);
    setCurrentQuestion(getRecommendedQuestion(state.attempts, requestedQuestionId));
  }, [requestedQuestionId]);

  useEffect(() => {
    setSelectedAnswers([]);
    setSubmitted(false);
    setLastCorrect(false);
  }, [currentQuestion?.id]);

  if (!currentQuestion) {
    return <EmptyState title="문제를 불러오는 중" description="추천 문제를 계산하고 있습니다." />;
  }

  const reviewItems = getReviewItems(attempts);
  const statusLabel = submitted ? (lastCorrect ? "정답 처리됨" : "오답 저장됨") : "풀이 전";

  function handleSubmit() {
    if (submitted || selectedAnswers.length === 0 || !currentQuestion) {
      return;
    }

    const question = currentQuestion;

    recordAttempt(question, selectedAnswers);
    const state = loadStudyState();
    const correct = isCorrectAnswer(question, selectedAnswers);

    setAttempts(state.attempts);
    setSubmitted(true);
    setLastCorrect(correct);
  }

  function moveToRecommended() {
    if (!currentQuestion) {
      return;
    }

    const nextQuestion = getRecommendedQuestion(attempts, null, [currentQuestion.id]);
    setCurrentQuestion(nextQuestion);
  }

  function moveToRandom() {
    if (!currentQuestion) {
      return;
    }

    setCurrentQuestion(pickRandomQuestion([currentQuestion.id]));
  }

  function moveToReview() {
    if (!currentQuestion) {
      return;
    }

    const nextReview = reviewItems.find((item) => item.question.id !== currentQuestion.id);
    if (nextReview) {
      setCurrentQuestion(nextReview.question);
      return;
    }

    setCurrentQuestion(getRecommendedQuestion(attempts, null, [currentQuestion.id]));
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className="panel overflow-hidden px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip-strong bg-slate-900">
            문제 {getQuestionIndex(currentQuestion.id) + 1} / {questions.length}
          </span>
          <span className="chip">{currentQuestion.exam}</span>
          <span className="chip">{currentQuestion.type === "single" ? "단일 선택" : "복수 선택"}</span>
          <span className="chip">{currentQuestion.difficulty}</span>
          <span
            className={`chip ${
              submitted ? (lastCorrect ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-rose-200 bg-rose-50 text-rose-700") : ""
            }`}
          >
            {statusLabel}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {currentQuestion.services.map((service) => (
            <ServiceBadge key={service} service={service} />
          ))}
        </div>

        <div className="mt-6">
          <h2 className="text-xl font-semibold leading-8 tracking-tight text-slate-900 sm:text-2xl">
            {currentQuestion.question}
          </h2>
          <p className="mt-3 text-sm text-slate-500">
            {currentQuestion.type === "single"
              ? "정답 하나를 고르세요."
              : "정답 여러 개를 모두 고르세요. 시험형 복수 선택 문제입니다."}
          </p>
        </div>

        <div className="mt-6 space-y-3">
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedAnswers.includes(index);
            const shouldReveal = submitted;
            const isAnswer = currentQuestion.answers.includes(index);
            const revealClass = shouldReveal
              ? isAnswer
                ? "border-emerald-300 bg-emerald-50"
                : isSelected
                  ? "border-rose-300 bg-rose-50"
                  : "border-slate-200 bg-white"
              : isSelected
                ? "border-accent bg-accent/5"
                : "border-slate-200 bg-white";

            return (
              <button
                key={option}
                type="button"
                onClick={() => setSelectedAnswers((current) => toggleAnswer(current, index, currentQuestion.type))}
                disabled={submitted}
                className={`flex w-full items-start gap-4 rounded-[24px] border p-4 text-left transition ${revealClass} ${
                  submitted ? "cursor-default" : "hover:border-accent/70"
                }`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-sm font-semibold text-slate-700">
                  {optionLabel[index]}
                </span>
                <span className="pt-1 text-base leading-7 text-slate-800">{option}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={selectedAnswers.length === 0 || submitted}
            className="rounded-2xl bg-slate-900 px-5 py-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            제출하고 해설 보기
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedAnswers([]);
              setSubmitted(false);
            }}
            className="rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-700"
          >
            선택 초기화
          </button>
        </div>

        {submitted ? <ExplanationPanel question={currentQuestion} isCorrect={lastCorrect} /> : null}

        {submitted ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={moveToRecommended}
              className="rounded-2xl bg-accent px-5 py-4 text-sm font-semibold text-white"
            >
              다음 추천 문제
            </button>
            <button
              type="button"
              onClick={moveToReview}
              className="rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-700"
            >
              오답 문제 이어서
            </button>
            <button
              type="button"
              onClick={moveToRandom}
              className="rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-700"
            >
              랜덤 문제
            </button>
          </div>
        ) : null}
      </section>

      <aside className="space-y-4">
        <section className="panel px-5 py-5">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Quick Start</p>
          <div className="mt-4 space-y-3">
            <button
              type="button"
              onClick={moveToRecommended}
              className="w-full rounded-2xl bg-accent px-4 py-4 text-sm font-semibold text-white"
            >
              약한 영역 추천 문제
            </button>
            <button
              type="button"
              onClick={moveToRandom}
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-sm font-semibold text-slate-700"
            >
              랜덤으로 한 문제
            </button>
            <button
              type="button"
              onClick={moveToReview}
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-sm font-semibold text-slate-700"
            >
              오답 다시 풀기
            </button>
          </div>
        </section>

        <section className="panel px-5 py-5">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Weak Signal</p>
          <p className="mt-4 text-sm leading-6 text-slate-700">
            최근 오답 중심으로 추천이 바뀝니다. 출퇴근길에는 추천 문제만 연속으로 풀면 약한 서비스가 반복 노출됩니다.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {reviewItems.slice(0, 4).flatMap((item) => item.question.services).slice(0, 6).map((service, index) => (
              <span key={`${service}-${index}`} className="chip">
                {service}
              </span>
            ))}
          </div>
          <Link
            href="/review"
            className="mt-4 inline-flex rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700"
          >
            오답노트 바로 보기
          </Link>
        </section>
      </aside>
    </div>
  );
}
