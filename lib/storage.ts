"use client";

import type { AttemptRecord, Question, StudyState } from "@/types/exam";
import { isCorrectAnswer } from "@/lib/questions";

export const STORAGE_KEY = "aws-saa-c03-study-state";

const defaultState: StudyState = {
  attempts: [],
};

export function loadStudyState(): StudyState {
  if (typeof window === "undefined") {
    return defaultState;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return defaultState;
    }

    const parsed = JSON.parse(raw) as StudyState;
    if (!Array.isArray(parsed.attempts)) {
      return defaultState;
    }

    return {
      attempts: parsed.attempts,
    };
  } catch {
    return defaultState;
  }
}

export function saveStudyState(state: StudyState) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function recordAttempt(question: Question, selectedAnswers: number[]) {
  const state = loadStudyState();
  const attempt: AttemptRecord = {
    questionId: question.id,
    selectedAnswers,
    isCorrect: isCorrectAnswer(question, selectedAnswers),
    timestamp: new Date().toISOString(),
    services: question.services,
    keywords: question.keywords,
  };

  const nextState: StudyState = {
    attempts: [attempt, ...state.attempts],
  };

  saveStudyState(nextState);

  return attempt;
}
