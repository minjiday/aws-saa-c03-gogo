import { builtInQuestions } from "@/data/questions";
import type { ConfidenceLevel, Question, UserQuestionState } from "@/types/exam";

export const bookmarkReasonOptions = [
  "자주 나오는 유형",
  "헷갈리는 개념",
  "다시 보고 싶은 문제",
  "암기용",
] as const;

export function mergeQuestionPools(customQuestions: Question[]) {
  const merged = new Map<string, Question>();

  [...builtInQuestions, ...customQuestions].forEach((question) => {
    merged.set(question.id, question);
  });

  return [...merged.values()];
}

export function isCorrectAnswer(question: Question, selectedAnswers: number[]) {
  if (question.answers.length !== selectedAnswers.length) {
    return false;
  }

  const sortedAnswer = [...question.answers].sort((left, right) => left - right);
  const sortedSelection = [...selectedAnswers].sort((left, right) => left - right);

  return sortedAnswer.every((answer, index) => answer === sortedSelection[index]);
}

export function normalizeConfidence(confidence?: ConfidenceLevel) {
  return confidence ?? "medium";
}

export function buildQuestionStateMap(states: UserQuestionState[]) {
  return new Map(states.map((state) => [state.questionId, state]));
}

export function getQuestionById(questions: Question[], questionId?: string | null) {
  if (!questionId) {
    return null;
  }

  return questions.find((question) => question.id === questionId) ?? null;
}

export function questionSearchText(question: Question) {
  return [question.question, question.domain, ...question.services, ...question.keywords, ...(question.trapKeywords ?? [])]
    .join(" ")
    .toLowerCase();
}

export function nextReviewDate(currentState: UserQuestionState | undefined, isCorrect: boolean, nowIso: string) {
  const base = new Date(nowIso);
  const daysToAdd = isCorrect ? 4 : currentState?.wrongCount ? 2 : 1;
  base.setDate(base.getDate() + daysToAdd);
  return base.toISOString();
}

export function getWrongChoiceReason(question: Question, selectedAnswers: number[]) {
  const firstWrongIndex = selectedAnswers.find((index) => !question.answers.includes(index));

  if (typeof firstWrongIndex === "number") {
    return question.explanation.wrongReasons[firstWrongIndex] || question.explanation.pitfall || "오답 키워드에 흔들렸을 가능성이 큽니다.";
  }

  return question.explanation.pitfall || "정답 키워드보다 함정 키워드가 더 크게 보였을 수 있습니다.";
}
