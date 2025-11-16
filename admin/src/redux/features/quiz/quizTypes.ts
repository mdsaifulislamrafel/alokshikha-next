
// src/types/quiz.ts

export interface QuizType {
  _id: string;
  title: string;
  description: string;
  timer: number;
  createdBy: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateQuizRequest {
  title: string;
  description: string;
  categoryId: string;
  timer: number;
}

export interface CreateQuizResponse {
  statusCode: number;
  message: string;
  data: QuizType;
}

export interface GetQuizResponse {
  statusCode: number;
  message: string;
  data: QuizType[];
}

// 🧩 Define types
export interface Option {
  text: string;
  isCorrect: boolean;
}

export interface Option {
  text: string;
  isCorrect: boolean;
}

export interface AddQuestionPayload {
  quizId: string;
  questionText: string;
  options: Option[];
}

export interface QuestionResponse {
  _id: string;
  quizId: string;
  questionText: string;
  options: Option[];
  createdAt?: string;
  updatedAt?: string;
}

export interface QuestionApiResponse{
  statusCode: number;
  message: string;
  data: QuestionResponse[];
}

export interface UpdateQuestionPayload {
  id: string;
  questionText: string;
  options: Option[];
}

export interface IAnswerResponse {
  questionId: string; // ObjectId in string form
  selectedOption?: string; // ObjectId in string form
}

// Represents a full Attempt record (as returned from API)
export interface IAttemptResponse {
  _id: string;
  userId: string;
  quizId: string;
  score: number;
  answers: IAnswerResponse[];
  completedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AttemptsResponse{
  statusCode: number;
  message: string;
  data: IAttemptResponse[];
}
