export interface Test {
  input: string;
  expected: string;
}

export interface Problem {
  id: string;
  title: string;
  description: string;
  difficulty: "Easy" | "Medium" | "Hard";
  testCases: Test[];
  tags: string[];
  boilerplate: {
    [key: string]: string;
  };
}

export interface TestResult {
  input: string;
  expected: string;
  actual: string;
  error?: string;
  passed: boolean;
}

export interface Submission {
  id: string;
  problemId: string;
  username: string;
  code: string;
  language: string;
  status: "Pending" | "Accepted" | "Wrong Answer" | "Runtime Error" | "Time Limit Exceeded" | "Compilation Error" | "Internal Error";
  results: TestResult[];
  createdAt: Date;
}

export interface LeaderboardEntry {
  username: string;
  solvedCount: number;
  quizScore: number;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctOption: number;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  questions: QuizQuestion[];
  difficulty: "Easy" | "Medium" | "Hard";
}

export interface QuizResult {
  username: string;
  quizId: string;
  score: number;
  total: number;
  createdAt: Date;
}
