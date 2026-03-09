"use client";

import {
  createContext,
  startTransition,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { buildStudyStats } from "@/lib/analytics";
import {
  addAttempt,
  bulkPutCustomQuestions,
  clearProgressStores,
  getAllAttempts,
  getAllCustomQuestions,
  getAllQuestionStates,
  getStudyMeta,
  putQuestionState,
  setStudyMeta,
} from "@/lib/idb";
import { isCorrectAnswer, mergeQuestionPools, nextReviewDate, normalizeConfidence } from "@/lib/questions";
import type { AttemptRecord, ConfidenceLevel, Question, StudyMeta, StudyMode, UserQuestionState } from "@/types/exam";

type AnswerPayload = {
  question: Question;
  selectedAnswers: number[];
  confidence?: ConfidenceLevel;
  mode: StudyMode;
  elapsedSeconds?: number;
};

type StudyContextValue = {
  ready: boolean;
  questions: Question[];
  questionStates: UserQuestionState[];
  attempts: AttemptRecord[];
  meta: StudyMeta;
  refresh: () => Promise<void>;
  answerQuestion: (payload: AnswerPayload) => Promise<{ attempt: AttemptRecord; nextState: UserQuestionState }>;
  setBookmark: (questionId: string, reasons: string[]) => Promise<void>;
  importQuestions: (questions: Question[]) => Promise<void>;
  resetProgress: () => Promise<void>;
  startNewCycle: () => Promise<void>;
  getQuestionState: (questionId: string) => UserQuestionState | undefined;
};

const defaultMeta: StudyMeta = {
  currentCycle: 1,
  installedAt: new Date().toISOString(),
};

const StudyContext = createContext<StudyContextValue | null>(null);

export function StudyProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [questionStates, setQuestionStates] = useState<UserQuestionState[]>([]);
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [meta, setMeta] = useState<StudyMeta>(defaultMeta);

  const refresh = async () => {
    try {
      const [customQuestions, loadedStates, loadedAttempts, loadedMeta] = await Promise.all([
        getAllCustomQuestions(),
        getAllQuestionStates(),
        getAllAttempts(),
        getStudyMeta(),
      ]);

      startTransition(() => {
        setQuestions(mergeQuestionPools(customQuestions));
        setQuestionStates(loadedStates);
        setAttempts([...loadedAttempts].sort((left, right) => new Date(right.answeredAt).getTime() - new Date(left.answeredAt).getTime()));
        setMeta(loadedMeta);
        setReady(true);
      });
    } catch {
      startTransition(() => {
        setQuestions(mergeQuestionPools([]));
        setQuestionStates([]);
        setAttempts([]);
        setMeta(defaultMeta);
        setReady(true);
      });
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const stateMap = useMemo(() => new Map(questionStates.map((state) => [state.questionId, state])), [questionStates]);

  const value = useMemo<StudyContextValue>(
    () => ({
      ready,
      questions,
      questionStates,
      attempts,
      meta,
      refresh,
      async answerQuestion({ question, selectedAnswers, confidence, mode, elapsedSeconds }) {
        const currentState =
          stateMap.get(question.id) ?? {
            questionId: question.id,
            seen: false,
            solved: false,
            correctCount: 0,
            wrongCount: 0,
          };
        const answeredAt = new Date().toISOString();
        const isCorrect = isCorrectAnswer(question, selectedAnswers);

        const nextState: UserQuestionState = {
          ...currentState,
          questionId: question.id,
          seen: true,
          solved: true,
          correctCount: currentState.correctCount + (isCorrect ? 1 : 0),
          wrongCount: currentState.wrongCount + (isCorrect ? 0 : 1),
          lastSolvedAt: answeredAt,
          confidenceHistory: [...(currentState.confidenceHistory ?? []), normalizeConfidence(confidence)].slice(-20),
          nextReviewAt: nextReviewDate(currentState, isCorrect, answeredAt),
          reviewStage: isCorrect ? 3 : Math.min((currentState.reviewStage ?? 0) + 1, 2),
          lastResult: isCorrect ? "correct" : "wrong",
          lastSelectedAnswers: selectedAnswers,
          cycleSolvedIn: meta.currentCycle,
        };

        const attempt: AttemptRecord = {
          id: `${question.id}-${answeredAt}-${mode}`,
          questionId: question.id,
          selectedAnswers,
          isCorrect,
          answeredAt,
          services: question.services,
          domain: question.domain,
          keywords: question.keywords,
          confidence: normalizeConfidence(confidence),
          mode,
          elapsedSeconds,
        };

        await Promise.all([putQuestionState(nextState), addAttempt(attempt)]);
        await refresh();

        return {
          attempt,
          nextState,
        };
      },
      async setBookmark(questionId, reasons) {
        const currentState =
          stateMap.get(questionId) ?? {
            questionId,
            seen: false,
            solved: false,
            correctCount: 0,
            wrongCount: 0,
          };

        await putQuestionState({
          ...currentState,
          questionId,
          bookmarked: reasons.length > 0,
          bookmarkReason: reasons.length > 0 ? (reasons as UserQuestionState["bookmarkReason"]) : undefined,
        });
        await refresh();
      },
      async importQuestions(importedQuestions) {
        await bulkPutCustomQuestions(importedQuestions);
        await refresh();
      },
      async resetProgress() {
        await clearProgressStores();
        await refresh();
      },
      async startNewCycle() {
        await setStudyMeta({
          ...meta,
          currentCycle: meta.currentCycle + 1,
        });
        await refresh();
      },
      getQuestionState(questionId) {
        return stateMap.get(questionId);
      },
    }),
    [attempts, meta, questionStates, questions, ready, stateMap],
  );

  useMemo(() => buildStudyStats(questions, questionStates, attempts), [attempts, questionStates, questions]);

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

export function useStudy() {
  const context = useContext(StudyContext);

  if (!context) {
    throw new Error("useStudy must be used within StudyProvider.");
  }

  return context;
}
