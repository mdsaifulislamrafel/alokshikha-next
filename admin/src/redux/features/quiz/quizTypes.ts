export interface QuizType {
  _id: string;
  title: string;
  description: string;
  timer: number;
  categoryId?: { _id: string; name: string } | string;
  createdBy: string;
  isPublished: boolean; // ← NEW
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

export interface Option {
  _id?: string;
  text: string;
  isCorrect: boolean;
}

export interface AddQuestionPayload {
  quizId: string;
  questionText: string;
  options: Option[];
  explanation?: string; // ← NEW
  image?: string | null;   // ← NEW (URL after upload)
}

export interface QuestionResponse {
  _id: string;
  quizId: string;
  questionText: string;
  options: Option[];
  explanation?: string; // ← NEW
  image?: string | null;   // ← NEW
  createdAt?: string;
  updatedAt?: string;
}

export interface QuestionApiResponse {
  statusCode: number;
  message: string;
  data: QuestionResponse[];
}

export interface UpdateQuestionPayload {
  id: string;
  questionText: string;
  options: Option[];
  explanation?: string; // ← NEW
}

export interface IAnswerResponse {
  questionId: string;
  selectedOption?: string;
}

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

export interface AttemptsResponse {
  statusCode: number;
  message: string;
  data: IAttemptResponse[];
}