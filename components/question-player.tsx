"use client";

import { useEffect, useMemo, useState } from "react";
import { ExplanationPanel } from "@/components/explanation-panel";
import { EmptyState } from "@/components/empty-state";
import { ServiceBadge } from "@/components/service-badge";
import { useStudy } from "@/components/study-provider";
import { buildDashboardData, selectNextQuestion } from "@/lib/analytics";
import { bookmarkReasonOptions, getQuestionById, getWrongChoiceReason, isCorrectAnswer } from "@/lib/questions";
import type { ConfidenceLevel, Question } from "@/types/exam";

const optionLabels = ["A", "B", "C", "D", "E", "F"];

function toggleAnswer(current: number[], index: number, type: Question["type"]) {
  if (type === "single") {
    return [index];
  }

  return current.includes(index) ? current.filter((item) => item !== index) : [...current, index].sort((left, right) => left - right);
}

export function QuestionPlayer({ requestedQuestionId }: { requestedQuestionId?: string }) {
  const { ready, questions, questionStates, attempts, meta, answerQuestion, setBookmark, getQuestionState } = useStudy();
  const [currentQuestionId, setCurrentQuestionId] = useState<string | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [lastCorrect, setLastCorrect] = useState(false);
  const [confidence, setConfidence] = useState<ConfidenceLevel>("medium");
  const [sessionResults, setSessionResults] = useState<{ questionId: string; isCorrect: boolean; services: string[] }[]>([]);
  const [bookmarkDraft, setBookmarkDraft] = useState<string[]>([]);
  const [showReviewModePicker, setShowReviewModePicker] = useState(false);

  const dashboard = useMemo(() => buildDashboardData(questions, questionStates, attempts, meta), [attempts, meta, questionStates, questions]);
  const currentQuestion = getQuestionById(questions, currentQuestionId);
  const currentState = currentQuestion ? getQuestionState(currentQuestion.id) : undefined;

  useEffect(() => {
    if (!ready) {
      return;
    }

    if (currentQuestionId && !requestedQuestionId) {
      return;
    }

    const requested = getQuestionById(questions, requestedQuestionId);
    const nextQuestion = requested ?? selectNextQuestion(questions, questionStates, attempts, meta.currentCycle);
    setCurrentQuestionId(nextQuestion?.id ?? null);
  }, [attempts, currentQuestionId, meta.currentCycle, questionStates, questions, ready, requestedQuestionId]);

  useEffect(() => {
    if (!currentQuestion) {
      return;
    }

    setSelectedAnswers([]);
    setSubmitted(false);
    setLastCorrect(false);
    setConfidence("medium");
    setBookmarkDraft(currentState?.bookmarkReason ?? []);
    setShowReviewModePicker(false);
  }, [currentQuestion?.id, currentState?.bookmarkReason]);

  if (!ready) {
    return <EmptyState title="학습 모드를 준비하는 중입니다" description="문제 풀과 복습 상태를 계산하고 있습니다." />;
  }

  if (!currentQuestion) {
    return <EmptyState title="출제 가능한 문제가 없습니다" description="문제를 import 하거나 회독을 새로 시작해 주세요." />;
  }

  const sessionCorrect = sessionResults.filter((item) => item.isCorrect).length;
  const sessionAccuracy = sessionResults.length === 0 ? 0 : Math.round((sessionCorrect / sessionResults.length) * 100);
  const sessionWeakService = [...new Set(sessionResults.filter((item) => !item.isCorrect).flatMap((item) => item.services))][0] ?? "없음";
  const wrongChoiceReason = submitted ? getWrongChoiceReason(currentQuestion, selectedAnswers) : undefined;

  async function handleSubmit() {
    if (!currentQuestion || selectedAnswers.length === 0 || submitted) {
      return;
    }

    const result = isCorrectAnswer(currentQuestion, selectedAnswers);
    await answerQuestion({
      question: currentQuestion,
      selectedAnswers,
      confidence,
      mode: "study",
    });

    if (bookmarkDraft !== (currentState?.bookmarkReason ?? [])) {
      await setBookmark(currentQuestion.id, bookmarkDraft);
    }

    setSessionResults((current) => [...current, { questionId: currentQuestion.id, isCorrect: result, services: currentQuestion.services }]);
    setSubmitted(true);
    setLastCorrect(result);
  }

  function moveToNext(mode: "default" | "wrong" | "bookmarked" | "weak" = "default") {
    if (!currentQuestion) {
      return;
    }

    const excluded = [currentQuestion.id];
    const stateMap = new Map(questionStates.map((state) => [state.questionId, state]));

    const nextQuestion =
      mode === "default"
        ? selectNextQuestion(questions, questionStates, attempts, meta.currentCycle, excluded)
        : questions
            .filter((question) => !excluded.includes(question.id))
            .filter((question) => {
              const state = stateMap.get(question.id);
              if (mode === "wrong") {
                return (state?.wrongCount ?? 0) > 0;
              }
              if (mode === "bookmarked") {
                return Boolean(state?.bookmarked);
              }
              return dashboard.weakDomains.some((item) => item.name === question.domain);
            })[0] ?? selectNextQuestion(questions, questionStates, attempts, meta.currentCycle, excluded);

    if (dashboard.unseenCount === 0 && mode === "default") {
      setShowReviewModePicker(true);
    }

    setCurrentQuestionId(nextQuestion?.id ?? null);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className="panel px-5 py-5 sm:px-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-[24px] bg-slate-50 px-4 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">현재 세션 문제 수</p>
            <p className="mt-2 text-2xl font-semibold text-slate-950">{sessionResults.length}</p>
          </div>
          <div className="rounded-[24px] bg-slate-50 px-4 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">현재 세션 정답률</p>
            <p className="mt-2 text-2xl font-semibold text-slate-950">{sessionAccuracy}%</p>
          </div>
          <div className="rounded-[24px] bg-slate-50 px-4 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">자주 틀린 서비스</p>
            <p className="mt-2 text-lg font-semibold text-slate-950">{sessionWeakService}</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="chip-strong bg-slate-950">학습 모드</span>
          <span className="chip">{currentQuestion.difficulty}</span>
          <span className="chip">{currentQuestion.type === "single" ? "단일 선택" : "복수 선택"}</span>
          <span className="chip">{currentQuestion.domain}</span>
          <span className="chip">{currentState?.cycleSolvedIn === meta.currentCycle ? "이번 회독 기출" : "이번 회독 미풀이"}</span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {currentQuestion.services.map((service) => (
            <ServiceBadge key={service} service={service} />
          ))}
        </div>

        <h2 className="mt-5 text-xl font-semibold leading-8 tracking-tight text-slate-950 sm:text-2xl">{currentQuestion.question}</h2>

        <div className="mt-6 space-y-3">
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedAnswers.includes(index);
            const isAnswer = currentQuestion.answers.includes(index);
            const revealClass = submitted
              ? isAnswer
                ? "border-emerald-300 bg-emerald-50"
                : isSelected
                  ? "border-rose-300 bg-rose-50"
                  : "border-slate-200 bg-white"
              : isSelected
                ? "border-teal-500 bg-teal-50"
                : "border-slate-200 bg-white";

            return (
              <button
                key={`${currentQuestion.id}-${index}`}
                type="button"
                onClick={() => setSelectedAnswers((current) => toggleAnswer(current, index, currentQuestion.type))}
                disabled={submitted}
                className={`flex w-full items-start gap-4 rounded-[24px] border px-4 py-4 text-left transition ${revealClass}`}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-sm font-semibold text-slate-700">
                  {optionLabels[index]}
                </span>
                <span className="pt-1 text-base leading-7 text-slate-800">{option}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6">
          <p className="text-sm font-semibold text-slate-900">제출 전 확신도</p>
          <div className="mt-3 flex gap-2">
            {[
              { value: "high", label: "높음" },
              { value: "medium", label: "보통" },
              { value: "low", label: "낮음" },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setConfidence(item.value as ConfidenceLevel)}
                className={`rounded-2xl px-4 py-3 text-sm font-semibold ${
                  confidence === item.value ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 rounded-[24px] bg-amber-50 px-4 py-4">
          <p className="text-sm font-semibold text-amber-900">스크랩 사유</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {bookmarkReasonOptions.map((reason) => {
              const active = bookmarkDraft.includes(reason);
              return (
                <button
                  key={reason}
                  type="button"
                  onClick={() =>
                    setBookmarkDraft((current) =>
                      current.includes(reason) ? current.filter((item) => item !== reason) : [...current, reason],
                    )
                  }
                  className={`rounded-full px-3 py-2 text-xs font-semibold ${active ? "bg-amber-500 text-white" : "bg-white text-amber-900"}`}
                >
                  {reason}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={selectedAnswers.length === 0 || submitted}
            className="rounded-2xl bg-slate-950 px-5 py-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            제출하고 해설 보기
          </button>
          <button type="button" onClick={() => setSelectedAnswers([])} className="rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-700">
            선택 초기화
          </button>
        </div>

        {submitted ? <ExplanationPanel question={currentQuestion} isCorrect={lastCorrect} wrongChoiceReason={wrongChoiceReason} /> : null}

        {submitted ? (
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            <button type="button" onClick={() => moveToNext("default")} className="rounded-2xl bg-teal-600 px-5 py-4 text-sm font-semibold text-white">
              다음 문제
            </button>
            <button type="button" onClick={() => moveToNext("wrong")} className="rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-700">
              오답 위주 복습
            </button>
            <button type="button" onClick={() => moveToNext("bookmarked")} className="rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-700">
              스크랩 위주 복습
            </button>
          </div>
        ) : null}

        {showReviewModePicker ? (
          <div className="mt-5 rounded-[28px] bg-slate-50 px-5 py-5">
            <p className="text-lg font-semibold text-slate-950">1회독이 끝났습니다</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">이제 미풀이 문제 대신 복습 모드로 전환할 수 있습니다.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => moveToNext("wrong")} className="rounded-2xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white">
                오답 우선
              </button>
              <button type="button" onClick={() => moveToNext("bookmarked")} className="rounded-2xl bg-amber-500 px-4 py-3 text-sm font-semibold text-white">
                스크랩 우선
              </button>
              <button type="button" onClick={() => moveToNext("weak")} className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white">
                약점 영역 우선
              </button>
            </div>
          </div>
        ) : null}
      </section>

      <aside className="space-y-4">
        <section className="panel px-5 py-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Queue</p>
          <div className="mt-4 grid gap-3">
            <div className="rounded-[24px] bg-slate-50 px-4 py-4">
              <p className="text-sm font-semibold text-slate-900">전체 문제</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950">{questions.length}</p>
            </div>
            <div className="rounded-[24px] bg-slate-50 px-4 py-4">
              <p className="text-sm font-semibold text-slate-900">미풀이</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950">{dashboard.unseenCount}</p>
            </div>
            <div className="rounded-[24px] bg-slate-50 px-4 py-4">
              <p className="text-sm font-semibold text-slate-900">복습 due</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950">{dashboard.reviewDue}</p>
            </div>
          </div>
        </section>

        <section className="panel px-5 py-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Weak Signal</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {dashboard.weakServices.slice(0, 6).map((item) => (
              <span key={item.name} className="chip">
                {item.name} {item.count}
              </span>
            ))}
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-600">미풀이가 끝나면 오답, 스크랩, 약점 영역 순으로 복습이 이어집니다.</p>
        </section>
      </aside>
    </div>
  );
}
