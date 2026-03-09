export type ExamCode = "SAA-C03";

export type QuestionType = "single" | "multiple";

export type Difficulty = "easy" | "medium" | "hard";

export type ConfidenceLevel = "high" | "medium" | "low";

export type StudyMode = "study" | "exam";

export type BookmarkReason =
  | "자주 나오는 유형"
  | "헷갈리는 개념"
  | "다시 보고 싶은 문제"
  | "암기용";

export type Question = {
  id: string;
  exam: ExamCode;
  type: QuestionType;
  question: string;
  options: string[];
  answers: number[];
  difficulty: Difficulty;
  services: string[];
  domain: string;
  keywords: string[];
  trapKeywords?: string[];
  explanation: {
    correctReason: string;
    wrongReasons: string[];
    summary: string;
    memoryTip: string;
    compare?: string[];
    pitfall?: string;
  };
};

export type UserQuestionState = {
  questionId: string;
  seen: boolean;
  solved: boolean;
  correctCount: number;
  wrongCount: number;
  lastSolvedAt?: string;
  bookmarked?: boolean;
  bookmarkReason?: BookmarkReason[];
  confidenceHistory?: ConfidenceLevel[];
  nextReviewAt?: string;
  reviewStage?: number;
  lastResult?: "correct" | "wrong";
  lastSelectedAnswers?: number[];
  cycleSolvedIn?: number;
};

export type AttemptRecord = {
  id: string;
  questionId: string;
  selectedAnswers: number[];
  isCorrect: boolean;
  answeredAt: string;
  services: string[];
  domain: string;
  keywords: string[];
  confidence?: ConfidenceLevel;
  mode: StudyMode;
  elapsedSeconds?: number;
};

export type StudyStats = {
  totalSolved: number;
  totalCorrect: number;
  totalWrong: number;
  weakServices: Record<string, number>;
  weakDomains: Record<string, number>;
  bookmarkedCount: number;
};

export type StudyMeta = {
  currentCycle: number;
  installedAt: string;
};

export type ReviewFilterMode = "wrong" | "bookmarked" | "wrong+bookmarked" | "due" | "all";

export type ImportValidationResult = {
  validQuestions: Question[];
  duplicateIds: string[];
  invalidItems: string[];
};
