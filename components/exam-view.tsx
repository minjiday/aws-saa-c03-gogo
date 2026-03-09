"use client";

import { useEffect, useMemo, useState } from "react";
import { ExplanationPanel } from "@/components/explanation-panel";
import { EmptyState } from "@/components/empty-state";
import { ServiceBadge } from "@/components/service-badge";
import { useStudy } from "@/components/study-provider";
import { selectNextQuestion } from "@/lib/analytics";
import { getWrongChoiceReason, isCorrectAnswer } from "@/lib/questions";
import type { Question } from "@/types/exam";

const labels = ["A", "B", "C", "D", "E"];

type ExamConfig = {
  questionCount: number;
  perQuestionSeconds: number;
  totalMinutes: number;
  timerMode: "per-question" | "session";
};

function toggle(current: number[], index: number, type: Question["type"]) {
  if (type === "single") {
    return [index];
  }

  return current.includes(index) ? current.filter((item) => item !== index) : [...current, index];
}

export function ExamView() {
  const { ready, questions, questionStates, attempts, meta, answerQuestion } = useStudy();
  const [config, setConfig] = useState<ExamConfig>({
    questionCount: 10,
    perQuestionSeconds: 90,
    totalMinutes: 20,
    timerMode: "per-question",
  });
  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [examQuestions, setExamQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, number[]>>({});
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [saved, setSaved] = useState(false);

  const currentQuestion = examQuestions[currentIndex];

  useEffect(() => {
    if (!started || submitted) {
      return;
    }

    const timer = window.setInterval(() => {
      setRemainingSeconds((current) => {
        if (current <= 1) {
          if (config.timerMode === "per-question" && currentIndex < examQuestions.length - 1) {
            setCurrentIndex((index) => index + 1);
            return config.perQuestionSeconds;
          }

          setSubmitted(true);
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [config.perQuestionSeconds, config.timerMode, currentIndex, examQuestions.length, started, submitted]);

  const results = useMemo(
    () =>
      examQuestions.map((question) => {
        const selectedAnswers = responses[question.id] ?? [];
        return {
          question,
          selectedAnswers,
          isCorrect: isCorrectAnswer(question, selectedAnswers),
        };
      }),
    [examQuestions, responses],
  );

  if (!ready) {
    return <EmptyState title="시험 모드를 준비하는 중입니다" description="새 세션에 넣을 문제를 계산하고 있습니다." />;
  }

  if (!started) {
    return (
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <section className="panel px-6 py-6">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-teal-700">Exam Mode</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">실전 집중 세션</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="rounded-[24px] bg-slate-50 px-4 py-4">
              <span className="text-sm font-semibold text-slate-900">문항 수</span>
              <select
                value={config.questionCount}
                onChange={(event) => setConfig((current) => ({ ...current, questionCount: Number(event.target.value) }))}
                className="mt-3 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
              >
                {[10, 20, 30].map((value) => (
                  <option key={value} value={value}>{value}문제</option>
                ))}
              </select>
            </label>
            <label className="rounded-[24px] bg-slate-50 px-4 py-4">
              <span className="text-sm font-semibold text-slate-900">제한 방식</span>
              <select
                value={config.timerMode}
                onChange={(event) => setConfig((current) => ({ ...current, timerMode: event.target.value as ExamConfig["timerMode"] }))}
                className="mt-3 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
              >
                <option value="per-question">문제당 90초</option>
                <option value="session">전체 세션 타이머</option>
              </select>
            </label>
          </div>
          <button
            type="button"
            onClick={() => {
              const picked: Question[] = [];
              while (picked.length < Math.min(config.questionCount, questions.length)) {
                const next = selectNextQuestion(questions, questionStates, attempts, meta.currentCycle, picked.map((question) => question.id));
                if (!next) {
                  break;
                }
                picked.push(next);
              }
              setExamQuestions(picked);
              setResponses({});
              setCurrentIndex(0);
              setSaved(false);
              setRemainingSeconds(config.timerMode === "per-question" ? config.perQuestionSeconds : config.totalMinutes * 60);
              setStarted(true);
              setSubmitted(false);
            }}
            className="mt-5 rounded-2xl bg-slate-950 px-5 py-4 text-sm font-semibold text-white"
          >
            시험 세션 시작
          </button>
        </section>

        <aside className="panel px-5 py-5">
          <h3 className="section-title">규칙</h3>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
            <li>해설은 세션 종료 후에만 공개됩니다.</li>
            <li>시험 모드 결과도 IndexedDB에 저장되어 대시보드와 복습 목록에 반영됩니다.</li>
            <li>문제 선택은 미풀이 우선, 그다음 due 오답/스크랩/약점 순입니다.</li>
          </ul>
        </aside>
      </div>
    );
  }

  if (!currentQuestion && !submitted) {
    return <EmptyState title="출제 가능한 문제가 없습니다" description="학습 모드에서 문제를 더 가져오거나 import로 문제 풀을 확장해 주세요." />;
  }

  if (submitted) {
    const correctCount = results.filter((result) => result.isCorrect).length;

    return (
      <div className="grid gap-5">
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="panel px-5 py-5">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">총 문항</p>
            <p className="mt-2 text-3xl font-semibold text-slate-950">{results.length}</p>
          </div>
          <div className="panel px-5 py-5">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">정답</p>
            <p className="mt-2 text-3xl font-semibold text-emerald-600">{correctCount}</p>
          </div>
          <div className="panel px-5 py-5">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">정답률</p>
            <p className="mt-2 text-3xl font-semibold text-slate-950">{results.length === 0 ? 0 : Math.round((correctCount / results.length) * 100)}%</p>
          </div>
        </section>

        <button
          type="button"
          disabled={saved}
          onClick={async () => {
            for (const result of results) {
              await answerQuestion({
                question: result.question,
                selectedAnswers: result.selectedAnswers,
                mode: "exam",
              });
            }
            setSaved(true);
            setStarted(false);
          }}
          className="rounded-2xl bg-slate-950 px-5 py-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {saved ? "저장 완료" : "결과 저장 후 종료"}
        </button>

        <section className="grid gap-4">
          {results.map((result, index) => (
            <article key={result.question.id} className="panel px-5 py-5">
              <p className="text-sm font-semibold text-slate-500">문항 {index + 1}</p>
              <h3 className="mt-2 text-lg font-semibold text-slate-950">{result.question.question}</h3>
              <ExplanationPanel
                question={result.question}
                isCorrect={result.isCorrect}
                wrongChoiceReason={getWrongChoiceReason(result.question, result.selectedAnswers)}
              />
            </article>
          ))}
        </section>
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <section className="panel px-6 py-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip-strong bg-slate-950">시험 모드</span>
          <span className="chip">
            {currentIndex + 1} / {examQuestions.length}
          </span>
          <span className="chip">남은 시간 {remainingSeconds}s</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {currentQuestion.services.map((service) => (
            <ServiceBadge key={service} service={service} />
          ))}
        </div>
        <h2 className="mt-5 text-xl font-semibold leading-8 tracking-tight text-slate-950">{currentQuestion.question}</h2>

        <div className="mt-6 space-y-3">
          {currentQuestion.options.map((option, index) => {
            const selected = (responses[currentQuestion.id] ?? []).includes(index);
            return (
              <button
                key={`${currentQuestion.id}-${index}`}
                type="button"
                onClick={() =>
                  setResponses((current) => ({
                    ...current,
                    [currentQuestion.id]: toggle(current[currentQuestion.id] ?? [], index, currentQuestion.type),
                  }))
                }
                className={`flex w-full items-start gap-4 rounded-[24px] border px-4 py-4 text-left ${selected ? "border-teal-500 bg-teal-50" : "border-slate-200 bg-white"}`}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-sm font-semibold text-slate-700">
                  {labels[index]}
                </span>
                <span className="pt-1 text-base leading-7 text-slate-800">{option}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))}
            className="rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-700"
          >
            이전 문제
          </button>
          <button
            type="button"
            onClick={() => {
              if (currentIndex === examQuestions.length - 1) {
                setSubmitted(true);
                return;
              }
              setCurrentIndex((index) => index + 1);
              if (config.timerMode === "per-question") {
                setRemainingSeconds(config.perQuestionSeconds);
              }
            }}
            className="rounded-2xl bg-slate-950 px-5 py-4 text-sm font-semibold text-white"
          >
            {currentIndex === examQuestions.length - 1 ? "세션 종료" : "다음 문제"}
          </button>
        </div>
      </section>

      <aside className="panel px-5 py-5">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Answer Sheet</p>
        <div className="mt-4 grid grid-cols-5 gap-2">
          {examQuestions.map((question, index) => {
            const answered = (responses[question.id] ?? []).length > 0;
            return (
              <button
                key={question.id}
                type="button"
                onClick={() => setCurrentIndex(index)}
                className={`rounded-2xl px-3 py-3 text-xs font-semibold ${currentIndex === index ? "bg-slate-950 text-white" : answered ? "bg-teal-100 text-teal-800" : "bg-slate-100 text-slate-500"}`}
              >
                {index + 1}
              </button>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
