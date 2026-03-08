import { keywordCards, serviceSummaries } from "@/data/keyword-bank";
import { questions } from "@/lib/questions";
import type { AttemptRecord, Question } from "@/types/exam";

type RankedItem = {
  name: string;
  count: number;
};

function dateKey(iso: string) {
  return new Date(iso).toLocaleDateString("sv-SE", {
    timeZone: "Asia/Seoul",
  });
}

export function getTodayKey() {
  return new Date().toLocaleDateString("sv-SE", {
    timeZone: "Asia/Seoul",
  });
}

export function getTodayAttempts(attempts: AttemptRecord[]) {
  const today = getTodayKey();
  return attempts.filter((attempt) => dateKey(attempt.timestamp) === today);
}

export function rankWeakServices(attempts: AttemptRecord[], limit = 5): RankedItem[] {
  const counter = new Map<string, number>();

  attempts
    .filter((attempt) => !attempt.isCorrect)
    .forEach((attempt) => {
      attempt.services.forEach((service) => {
        counter.set(service, (counter.get(service) ?? 0) + 1);
      });
    });

  return [...counter.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((left, right) => right.count - left.count)
    .slice(0, limit);
}

export function rankKeywords(attempts: AttemptRecord[], limit = 8): RankedItem[] {
  const counter = new Map<string, number>();

  attempts.forEach((attempt) => {
    const weight = attempt.isCorrect ? 1 : 2;
    attempt.keywords.forEach((keyword) => {
      counter.set(keyword, (counter.get(keyword) ?? 0) + weight);
    });
  });

  return [...counter.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((left, right) => right.count - left.count)
    .slice(0, limit);
}

export function getLatestAttemptMap(attempts: AttemptRecord[]) {
  const latest = new Map<string, AttemptRecord>();

  [...attempts]
    .sort((left, right) => new Date(right.timestamp).getTime() - new Date(left.timestamp).getTime())
    .forEach((attempt) => {
      if (!latest.has(attempt.questionId)) {
        latest.set(attempt.questionId, attempt);
      }
    });

  return latest;
}

export function getReviewItems(attempts: AttemptRecord[]) {
  const latest = getLatestAttemptMap(attempts);

  return [...latest.values()]
    .filter((attempt) => !attempt.isCorrect)
    .map((attempt) => {
      const question = questions.find((item) => item.id === attempt.questionId);
      return question ? { question, attempt } : null;
    })
    .filter((item): item is { question: Question; attempt: AttemptRecord } => item !== null)
    .sort((left, right) => new Date(right.attempt.timestamp).getTime() - new Date(left.attempt.timestamp).getTime());
}

export function getRecommendedQuestion(
  attempts: AttemptRecord[],
  preferredQuestionId?: string | null,
  excludeQuestionIds: string[] = [],
) {
  if (preferredQuestionId) {
    const direct = questions.find((question) => question.id === preferredQuestionId);
    if (direct) {
      return direct;
    }
  }

  const weakServices = rankWeakServices(attempts, 5);
  const weakness = new Map(weakServices.map((item) => [item.name, item.count]));
  const latestAttempt = getLatestAttemptMap(attempts);

  const scored = questions
    .filter((question) => !excludeQuestionIds.includes(question.id))
    .map((question) => {
    const last = latestAttempt.get(question.id);
    const weaknessScore = question.services.reduce((sum, service) => sum + (weakness.get(service) ?? 0), 0);
    const unseenBonus = last ? 0 : 4;
    const retryBonus = last && !last.isCorrect ? 6 : 0;
    const staleScore = last
      ? Math.min(
          3,
          Math.floor((Date.now() - new Date(last.timestamp).getTime()) / (1000 * 60 * 60 * 24)),
        )
      : 2;

      return {
        question,
        score: weaknessScore + unseenBonus + retryBonus + staleScore,
      };
    });

  scored.sort((left, right) => right.score - left.score);
  return scored[0]?.question ?? questions[0];
}

export function getQuestionStatus(questionId: string, attempts: AttemptRecord[]) {
  const latest = getLatestAttemptMap(attempts).get(questionId);
  if (!latest) {
    return "unseen";
  }
  return latest.isCorrect ? "correct" : "incorrect";
}

export function buildDashboardSummary(attempts: AttemptRecord[]) {
  const todayAttempts = getTodayAttempts(attempts);
  const totalAttempts = attempts.length;
  const correctCount = attempts.filter((attempt) => attempt.isCorrect).length;
  const incorrectCount = totalAttempts - correctCount;
  const accuracy = totalAttempts === 0 ? 0 : Math.round((correctCount / totalAttempts) * 100);

  return {
    todayAttempts,
    totalAttempts,
    correctCount,
    incorrectCount,
    accuracy,
    weakServices: rankWeakServices(attempts),
    topKeywords: rankKeywords(attempts),
  };
}

export function getTodayNewServices(attempts: AttemptRecord[]) {
  const today = getTodayKey();
  const firstSeen = new Map<string, string>();

  [...attempts]
    .sort((left, right) => new Date(left.timestamp).getTime() - new Date(right.timestamp).getTime())
    .forEach((attempt) => {
      attempt.services.forEach((service) => {
        if (!firstSeen.has(service)) {
          firstSeen.set(service, dateKey(attempt.timestamp));
        }
      });
    });

  return [...firstSeen.entries()]
    .filter(([, key]) => key === today)
    .map(([service]) => service);
}

export function getTodayConfusingConcept(attempts: AttemptRecord[]) {
  const todayAttempts = getTodayAttempts(attempts).filter((attempt) => !attempt.isCorrect);
  const keywords = rankKeywords(todayAttempts, 1);
  const services = rankWeakServices(todayAttempts, 1);

  return keywords[0]?.name ?? services[0]?.name ?? "아직 없음";
}

export function getServiceDescription(service: string) {
  return serviceSummaries[service] ?? `${service} 관련 핵심 개념을 반복 복습하세요.`;
}

export function getKeywordCardsForDisplay(attempts: AttemptRecord[]) {
  const ranked = rankKeywords(attempts, 12).map((item) => item.name);

  const personalized = keywordCards.filter((card) =>
    ranked.some((keyword) => card.trigger.includes(keyword) || keyword.includes(card.trigger) || keyword.includes(card.service)),
  );

  return personalized.length > 0 ? personalized : keywordCards;
}
