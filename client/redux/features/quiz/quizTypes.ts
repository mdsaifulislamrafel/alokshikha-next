import { ApiResponse } from "@/lib/types";

export interface IQuiz {
  _id: string;
  title: string;
  description?: string;
  categoryId: {
    _id: string;
    name: string;
  };
  timer: number;
  isPublished: boolean;
  createdBy: {
    _id: string;
    name: string;
  };
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IAnswer {
  questionId: {
    _id: string;
    questionText: string;
    image?: string | null;
    explanation?: string;
    options: IOption[];
  };
  selectedOption?: { _id: string };
}

export interface IAttempt {
  _id: string;
  userId: { _id: string; name: string };
  quizId: { _id: string; title: string };
  score: number;
  answers: IAnswer[];
  completedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IOption {
  _id: string;
  text: string;
  image?: string | null; // ← option can have image
  isCorrect: boolean;
}

export interface IQuestion {
  _id: string;
  quizId: { _id: string };
  questionText: string;
  image?: string | null; // ← question-level image
  explanation?: string;  // ← explanation shown after submit
  options: IOption[];
}

export interface QuizResponse extends ApiResponse {
  data: IQuiz[];
}

export interface QuizAttemptResponse extends ApiResponse {
  // Multiple attempts per quiz — array of arrays or flat list
  data: IAttempt[];
}

export interface QuestionResponse extends ApiResponse {
  data: IQuestion[];
}