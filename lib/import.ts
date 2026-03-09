import type { ImportValidationResult, Question } from "@/types/exam";

function isQuestion(value: unknown): value is Question {
  if (!value || typeof value !== "object") {
    return false;
  }

  const question = value as Question;

  return (
    typeof question.id === "string" &&
    question.exam === "SAA-C03" &&
    (question.type === "single" || question.type === "multiple") &&
    typeof question.question === "string" &&
    Array.isArray(question.options) &&
    Array.isArray(question.answers) &&
    typeof question.domain === "string" &&
    Array.isArray(question.services) &&
    Array.isArray(question.keywords) &&
    typeof question.explanation?.correctReason === "string" &&
    Array.isArray(question.explanation?.wrongReasons) &&
    typeof question.explanation?.summary === "string" &&
    typeof question.explanation?.memoryTip === "string"
  );
}

export function validateImportPayload(raw: string, existingIds: Set<string>): ImportValidationResult {
  const duplicateIds: string[] = [];
  const invalidItems: string[] = [];
  const validQuestions: Question[] = [];

  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      validQuestions: [],
      duplicateIds: [],
      invalidItems: ["JSON 파싱에 실패했습니다."],
    };
  }

  const list = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === "object" && Array.isArray((parsed as { questions?: unknown[] }).questions)
      ? (parsed as { questions: unknown[] }).questions
      : [];

  if (list.length === 0) {
    return {
      validQuestions: [],
      duplicateIds: [],
      invalidItems: ["문제 배열이 비어 있습니다."],
    };
  }

  const seenIds = new Set<string>();

  list.forEach((item, index) => {
    if (!isQuestion(item)) {
      invalidItems.push(`index ${index}: Question 스키마와 맞지 않습니다.`);
      return;
    }

    if (seenIds.has(item.id) || existingIds.has(item.id)) {
      duplicateIds.push(item.id);
      return;
    }

    seenIds.add(item.id);
    validQuestions.push(item);
  });

  return {
    validQuestions,
    duplicateIds,
    invalidItems,
  };
}
