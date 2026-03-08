export type ExamCode = "SAA-C03";

export type Question = {
  id: string;
  exam: ExamCode;
  type: "single" | "multiple";
  question: string;
  options: string[];
  answers: number[];
  difficulty: "easy" | "medium" | "hard";
  services: string[];
  keywords: string[];
  explanation: {
    correctReason: string;
    wrongReasons: string[];
    summary: string;
    memoryTip: string;
    compare?: string[];
  };
};

export type AttemptRecord = {
  questionId: string;
  selectedAnswers: number[];
  isCorrect: boolean;
  timestamp: string;
  services: string[];
  keywords: string[];
};

export type StudyState = {
  attempts: AttemptRecord[];
};

export type ServiceKeywordCard = {
  service: string;
  trigger: string;
  answer: string;
  summary: string;
};
