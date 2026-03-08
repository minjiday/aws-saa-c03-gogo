import rawQuestions from "@/data/questions.json";
import type { Question } from "@/types/exam";

export const questions = rawQuestions as Question[];

export const questionMap = new Map(questions.map((question) => [question.id, question]));

export function getQuestionIndex(questionId: string) {
  return questions.findIndex((question) => question.id === questionId);
}

export function getQuestionById(questionId?: string | null) {
  if (!questionId) {
    return null;
  }

  return questionMap.get(questionId) ?? null;
}

export function isCorrectAnswer(question: Question, selectedAnswers: number[]) {
  if (question.answers.length !== selectedAnswers.length) {
    return false;
  }

  const selected = [...selectedAnswers].sort((left, right) => left - right);
  const answer = [...question.answers].sort((left, right) => left - right);

  return answer.every((value, index) => value === selected[index]);
}
