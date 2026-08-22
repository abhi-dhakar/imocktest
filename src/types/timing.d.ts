export type QuestionStatus =
  | "UNATTEMPTED"
  | "ATTEMPTED"
  | "MARKED"
  | "MARKED_ANSWERED";

export interface QuestionTimingPayload {
  questionId: string;
  questionOrder: number;
  totalTimeSpent: number; // in milliseconds
  visitCount: number;
  answerChanges: number;
  selectedOption: any;
  markedForReview: boolean;
  status: QuestionStatus;
}

export interface PeerBenchmark {
  medianTime: number; // in milliseconds (primary metric)
  averageTime: number; // in milliseconds
  attemptCount: number;
  correctAnswerRate: number | null; // percentage 0 - 100
}

export interface QuestionTimeAnalysisDetail {
  questionId: string;
  questionOrder: number;
  totalTimeSpent: number;
  visitCount: number;
  answerChanges: number;
  isCorrect: boolean | null;
  markedForReview: boolean;
  status: QuestionStatus;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  subject: string;
  chapter: string;
  topic: string;
  benchmark: {
    medianTime: number;
    averageTime: number;
    timeDifference: number;
    isSlower: boolean;
    isSignificantlySlower: boolean;
    isSignificantlyFaster: boolean;
  } | null;
  overthinkingSignals: {
    highVisits: boolean;
    highTimeChanges: boolean;
    excessiveTime: boolean;
    wrongAfterEffort: boolean;
  };
}

export interface TestTimeAnalysisSummary {
  totalAttempted: number;
  totalUnattempted: number;
  averageTimePerQuestion: number;
  medianTimePerQuestion: number;
  fastestQuestion: {
    questionOrder: number;
    time: number;
  };
  slowestQuestion: {
    questionOrder: number;
    time: number;
  };
  mostVisitedQuestion: {
    questionOrder: number;
    visits: number;
  };
}