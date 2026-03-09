import type { Difficulty, Question } from "@/types/exam";

type QuestionSeed = {
  slug: string;
  domain: string;
  difficulty: Difficulty;
  services: string[];
  keywords: string[];
  trapKeywords: string[];
  scenario: string;
  correctOption: string;
  wrongOptions: [string, string, string];
  correctReason: string;
  wrongReasons: [string, string, string];
  summary: string;
  memoryTip: string;
  compare: string[];
  pitfall: string;
  misconception: string;
};

const variantPatterns = [
  {
    suffix: "scenario",
    stem: (seed: QuestionSeed) => `${seed.scenario} 가장 적절한 선택지는 무엇인가?`,
    order: ["wrong-0", "correct", "wrong-1", "wrong-2"] as const,
  },
  {
    suffix: "review",
    stem: (seed: QuestionSeed) =>
      `${seed.scenario} 설계 리뷰에서 핵심 요구사항을 가장 직접적으로 만족하는 답은 무엇인가?`,
    order: ["correct", "wrong-1", "wrong-0", "wrong-2"] as const,
  },
  {
    suffix: "keyword",
    stem: (seed: QuestionSeed) =>
      `키워드가 "${seed.keywords.slice(0, 2).join(", ")}"라면 아래 시나리오의 정답은 무엇인가? ${seed.scenario}`,
    order: ["wrong-2", "wrong-0", "correct", "wrong-1"] as const,
  },
  {
    suffix: "trap",
    stem: (seed: QuestionSeed) =>
      `${seed.scenario} 시험장에서 "${seed.trapKeywords.slice(0, 2).join(", ")}" 같은 함정 단어에 흔들리지 않을 때 골라야 할 답은 무엇인가?`,
    order: ["wrong-1", "wrong-2", "wrong-0", "correct"] as const,
  },
  {
    suffix: "ops",
    stem: (seed: QuestionSeed) =>
      `${seed.scenario} 운영 부담과 시험형 키워드를 함께 고려할 때 가장 먼저 떠올려야 할 서비스는 무엇인가?`,
    order: ["wrong-0", "wrong-2", "correct", "wrong-1"] as const,
  },
];

type OptionToken = (typeof variantPatterns)[number]["order"][number];

function resolveOption(seed: QuestionSeed, token: OptionToken) {
  if (token === "correct") {
    return {
      text: seed.correctOption,
      isAnswer: true,
      wrongReason: "",
    };
  }

  const index = Number(token.split("-")[1]);

  return {
    text: seed.wrongOptions[index],
    isAnswer: false,
    wrongReason: seed.wrongReasons[index],
  };
}

export function buildQuestionsFromSeeds(prefix: string, seeds: QuestionSeed[]) {
  return seeds.flatMap((seed) =>
    variantPatterns.map((variant, variantIndex) => {
      const resolved = variant.order.map((token) => resolveOption(seed, token));

      return {
        id: `${prefix}-${seed.slug}-${variant.suffix}-${variantIndex + 1}`,
        exam: "SAA-C03",
        type: "single",
        question: variant.stem(seed),
        options: resolved.map((option) => option.text),
        answers: resolved
          .map((option, index) => (option.isAnswer ? index : -1))
          .filter((index) => index >= 0),
        difficulty: seed.difficulty,
        services: seed.services,
        domain: seed.domain,
        keywords: seed.keywords,
        trapKeywords: seed.trapKeywords,
        explanation: {
          correctReason: seed.correctReason,
          wrongReasons: resolved.map((option) => option.wrongReason),
          summary: seed.summary,
          memoryTip: `${seed.memoryTip} ${seed.misconception}`,
          compare: seed.compare,
          pitfall: seed.pitfall,
        },
      } satisfies Question;
    }),
  );
}
