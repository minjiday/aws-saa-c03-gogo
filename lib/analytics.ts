import type {
  AttemptRecord,
  Question,
  ReviewFilterMode,
  StudyMeta,
  StudyStats,
  UserQuestionState,
} from "@/types/exam";
import { buildQuestionStateMap, questionSearchText } from "@/lib/questions";

type RankedItem = {
  name: string;
  count: number;
};

type ReviewFilters = {
  mode: ReviewFilterMode;
  services: string[];
  domains: string[];
  difficulties: string[];
  search: string;
};

function sortRanked(map: Map<string, number>, limit?: number) {
  const ranked = [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((left, right) => right.count - left.count);

  return typeof limit === "number" ? ranked.slice(0, limit) : ranked;
}

function daysBetween(fromIso?: string, to = Date.now()) {
  if (!fromIso) {
    return 999;
  }

  return Math.floor((to - new Date(fromIso).getTime()) / (1000 * 60 * 60 * 24));
}

function isDue(state?: UserQuestionState, now = Date.now()) {
  if (!state?.nextReviewAt) {
    return false;
  }

  return new Date(state.nextReviewAt).getTime() <= now;
}

function countByRecentWindow(
  attempts: AttemptRecord[],
  questions: Question[],
  windowStartDays: number,
  windowEndDays: number,
  selector: (question: Question) => string[],
) {
  const result = new Map<string, number>();
  const questionMap = new Map(questions.map((question) => [question.id, question]));
  const now = Date.now();

  attempts
    .filter((attempt) => !attempt.isCorrect)
    .filter((attempt) => {
      const days = daysBetween(attempt.answeredAt, now);
      return days >= windowStartDays && days < windowEndDays;
    })
    .forEach((attempt) => {
      const question = questionMap.get(attempt.questionId);
      if (!question) {
        return;
      }
      selector(question).forEach((name) => {
        result.set(name, (result.get(name) ?? 0) + 1);
      });
    });

  return result;
}

export function buildStudyStats(questions: Question[], states: UserQuestionState[], attempts: AttemptRecord[]): StudyStats {
  const weakServices = new Map<string, number>();
  const weakDomains = new Map<string, number>();
  const questionMap = new Map(questions.map((question) => [question.id, question]));
  let totalCorrect = 0;
  let totalWrong = 0;

  attempts.forEach((attempt) => {
    if (attempt.isCorrect) {
      totalCorrect += 1;
      return;
    }

    totalWrong += 1;
    const question = questionMap.get(attempt.questionId);
    if (!question) {
      return;
    }

    question.services.forEach((service) => {
      weakServices.set(service, (weakServices.get(service) ?? 0) + 1);
    });
    weakDomains.set(question.domain, (weakDomains.get(question.domain) ?? 0) + 1);
  });

  return {
    totalSolved: states.filter((state) => state.solved).length,
    totalCorrect,
    totalWrong,
    weakServices: Object.fromEntries(weakServices.entries()),
    weakDomains: Object.fromEntries(weakDomains.entries()),
    bookmarkedCount: states.filter((state) => state.bookmarked).length,
  };
}

export function buildDashboardData(questions: Question[], states: UserQuestionState[], attempts: AttemptRecord[], meta: StudyMeta) {
  const stateMap = buildQuestionStateMap(states);
  const solvedInCycle = questions.filter((question) => stateMap.get(question.id)?.cycleSolvedIn === meta.currentCycle).length;
  const unseenCount = questions.filter((question) => stateMap.get(question.id)?.cycleSolvedIn !== meta.currentCycle).length;
  const reviewDue = questions.filter((question) => isDue(stateMap.get(question.id))).length;
  const cycleRate = questions.length === 0 ? 0 : Math.round((solvedInCycle / questions.length) * 100);
  const stats = buildStudyStats(questions, states, attempts);

  const weakServices = sortRanked(new Map(Object.entries(stats.weakServices)), 5);
  const weakDomains = sortRanked(new Map(Object.entries(stats.weakDomains)), 5);

  const recentWeak = countByRecentWindow(attempts, questions, 0, 7, (question) => [question.domain]);
  const previousWeak = countByRecentWindow(attempts, questions, 7, 14, (question) => [question.domain]);

  const risingAreas = sortRanked(
    new Map(
      [...new Set([...recentWeak.keys(), ...previousWeak.keys()])].map((domain) => [
        domain,
        (recentWeak.get(domain) ?? 0) - (previousWeak.get(domain) ?? 0),
      ]),
    ),
  )
    .filter((item) => item.count > 0)
    .slice(0, 5);

  const dueAreas = new Map<string, number>();
  const compareCounter = new Map<string, number>();

  questions.forEach((question) => {
    const state = stateMap.get(question.id);

    if (isDue(state)) {
      dueAreas.set(question.domain, (dueAreas.get(question.domain) ?? 0) + 1);
    }

    if ((state?.wrongCount ?? 0) > 0) {
      (question.explanation.compare ?? []).forEach((item) => {
        compareCounter.set(item, (compareCounter.get(item) ?? 0) + (state?.wrongCount ?? 0));
      });
    }
  });

  return {
    totalQuestions: questions.length,
    solvedInCycle,
    unseenCount,
    reviewDue,
    cycleRate,
    cycleComplete: questions.length > 0 && solvedInCycle === questions.length,
    weakServices,
    weakDomains,
    risingAreas,
    reviewAreas: sortRanked(dueAreas, 5),
    confusingComparisons: sortRanked(compareCounter, 5),
    stats,
  };
}

function scoreQuestion(question: Question, state: UserQuestionState | undefined, weakServices: Map<string, number>, weakDomains: Map<string, number>) {
  const staleBonus = daysBetween(state?.lastSolvedAt);
  const weakServiceBonus = question.services.reduce((sum, service) => sum + (weakServices.get(service) ?? 0), 0);
  const weakDomainBonus = weakDomains.get(question.domain) ?? 0;
  const wrongBias = (state?.wrongCount ?? 0) * 4;
  const bookmarkBias = state?.bookmarked ? 3 : 0;

  return staleBonus + weakServiceBonus + weakDomainBonus + wrongBias + bookmarkBias;
}

export function selectNextQuestion(
  questions: Question[],
  states: UserQuestionState[],
  attempts: AttemptRecord[],
  currentCycle: number,
  excludedIds: string[] = [],
) {
  const stateMap = buildQuestionStateMap(states);
  const stats = buildStudyStats(questions, states, attempts);
  const weakServices = new Map(Object.entries(stats.weakServices));
  const weakDomains = new Map(Object.entries(stats.weakDomains));

  const unseenPool = questions.filter(
    (question) => stateMap.get(question.id)?.cycleSolvedIn !== currentCycle && !excludedIds.includes(question.id),
  );

  if (unseenPool.length > 0) {
    return unseenPool.sort(
      (left, right) =>
        scoreQuestion(right, stateMap.get(right.id), weakServices, weakDomains) -
        scoreQuestion(left, stateMap.get(left.id), weakServices, weakDomains),
    )[0];
  }

  const dueWrongPool = questions.filter((question) => {
    const state = stateMap.get(question.id);
    return !excludedIds.includes(question.id) && isDue(state) && (state?.wrongCount ?? 0) > 0;
  });

  if (dueWrongPool.length > 0) {
    return dueWrongPool.sort(
      (left, right) =>
        scoreQuestion(right, stateMap.get(right.id), weakServices, weakDomains) -
        scoreQuestion(left, stateMap.get(left.id), weakServices, weakDomains),
    )[0];
  }

  const bookmarkPool = questions.filter((question) => stateMap.get(question.id)?.bookmarked && !excludedIds.includes(question.id));
  if (bookmarkPool.length > 0) {
    return bookmarkPool.sort(
      (left, right) =>
        scoreQuestion(right, stateMap.get(right.id), weakServices, weakDomains) -
        scoreQuestion(left, stateMap.get(left.id), weakServices, weakDomains),
    )[0];
  }

  const weakPool = questions.filter((question) => !excludedIds.includes(question.id));

  return weakPool.sort(
    (left, right) =>
      scoreQuestion(right, stateMap.get(right.id), weakServices, weakDomains) -
      scoreQuestion(left, stateMap.get(left.id), weakServices, weakDomains),
  )[0] ?? null;
}

export function buildKeywordCards(questions: Question[], states: UserQuestionState[]) {
  const stateMap = buildQuestionStateMap(states);

  return questions
    .filter((question) => {
      const state = stateMap.get(question.id);
      return !state || state.bookmarked || (state.wrongCount ?? 0) > 0;
    })
    .slice(0, 60)
    .map((question) => ({
      id: question.id,
      service: question.services[0] ?? question.domain,
      keyword: question.keywords[0] ?? question.domain,
      answerKeyword: question.explanation.summary,
      trapKeyword: question.trapKeywords?.[0] ?? "함정 키워드 없음",
      compare: question.explanation.compare?.[0] ?? "비교 포인트 없음",
      memoryTip: question.explanation.memoryTip,
    }));
}

export function getTodayKey() {
  return new Date().toLocaleDateString("sv-SE", {
    timeZone: "Asia/Seoul",
  });
}

export function getTodayAttempts(attempts: AttemptRecord[]) {
  const today = getTodayKey();

  return attempts.filter(
    (attempt) =>
      new Date(attempt.answeredAt).toLocaleDateString("sv-SE", {
        timeZone: "Asia/Seoul",
      }) === today,
  );
}

export function buildTodaySummary(questions: Question[], states: UserQuestionState[], attempts: AttemptRecord[]) {
  const todayAttempts = getTodayAttempts(attempts);
  const todayQuestionMap = new Map(questions.map((question) => [question.id, question]));
  const correct = todayAttempts.filter((attempt) => attempt.isCorrect).length;
  const wrong = todayAttempts.length - correct;
  const serviceCounter = new Map<string, number>();
  const keywordCounter = new Map<string, number>();
  const confusingCounter = new Map<string, number>();
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(23, 59, 59, 999);
  const dueTomorrow = states.filter((state) => {
    if (!state.nextReviewAt) {
      return false;
    }

    return new Date(state.nextReviewAt).getTime() <= tomorrow.getTime();
  }).length;

  todayAttempts.forEach((attempt) => {
    const question = todayQuestionMap.get(attempt.questionId);
    if (!question) {
      return;
    }

    question.services.forEach((service) => {
      serviceCounter.set(service, (serviceCounter.get(service) ?? 0) + 1);
    });
    question.keywords.forEach((keyword) => {
      keywordCounter.set(keyword, (keywordCounter.get(keyword) ?? 0) + 1);
    });

    if (!attempt.isCorrect) {
      (question.explanation.compare ?? []).forEach((compare) => {
        confusingCounter.set(compare, (confusingCounter.get(compare) ?? 0) + 1);
      });
    }
  });

  return {
    attempts: todayAttempts.length,
    correct,
    wrong,
    topServices: sortRanked(serviceCounter, 5),
    newKeywords: sortRanked(keywordCounter, 5),
    confusingPoints: sortRanked(confusingCounter, 3),
    dueTomorrow,
  };
}

export function buildShareText(questions: Question[], states: UserQuestionState[], attempts: AttemptRecord[]) {
  const summary = buildTodaySummary(questions, states, attempts);
  const weakServiceText = summary.topServices.slice(0, 2).map((item) => item.name).join(", ") || "없음";
  const confusionText = summary.confusingPoints[0]?.name ?? "특별히 없었음";

  return `오늘은 ${summary.attempts}문제를 풀었고 ${summary.correct}문제 정답, ${summary.wrong}문제 오답. 약한 영역은 ${weakServiceText}. 특히 ${confusionText} 비교가 헷갈렸음. 내일 복습 대상은 ${summary.dueTomorrow}개.`;
}

export function filterReviewQuestions(questions: Question[], states: UserQuestionState[], filters: ReviewFilters) {
  const stateMap = buildQuestionStateMap(states);
  const query = filters.search.trim().toLowerCase();

  return questions.filter((question) => {
    const state = stateMap.get(question.id);
    const matchesMode =
      filters.mode === "all"
        ? true
        : filters.mode === "wrong"
          ? (state?.wrongCount ?? 0) > 0
          : filters.mode === "bookmarked"
            ? Boolean(state?.bookmarked)
            : filters.mode === "wrong+bookmarked"
              ? Boolean(state?.bookmarked) && (state?.wrongCount ?? 0) > 0
              : isDue(state);

    const matchesService = filters.services.length === 0 || filters.services.some((service) => question.services.includes(service));
    const matchesDomain = filters.domains.length === 0 || filters.domains.includes(question.domain);
    const matchesDifficulty = filters.difficulties.length === 0 || filters.difficulties.includes(question.difficulty);
    const matchesSearch = !query || questionSearchText(question).includes(query);

    return matchesMode && matchesService && matchesDomain && matchesDifficulty && matchesSearch;
  });
}
