import { ApiResponse } from "@/lib/types";


export interface IQuiz {
title: string;
  description?: string;
  categoryId: {
        _id: string;
        name: string;
  }
  timer: number; // in minutes
  createdBy: {
    _id: string;
    name: string;
  }
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IAnswer {
  questionId: {_id: string;}
  selectedOption?: {_id: string}
}

export interface IAttempt {
    _id: string;
     userId: {_id: string; name: string};
  quizId: {_id: string}
  score: number;
  answers: IAnswer[];
  completedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Options {
    _id: string;
    text: string;
    isCorrect: boolean;
}

export interface IQuestion {
   _id: string;
   quizId: {_id: string};
   questionText: string;
   options: Options[];
}

export interface QuizResponse extends ApiResponse {
    data: IQuiz[];
}

export interface QuizAttemptResponse extends ApiResponse {
    data: IAttempt[]
}

export interface QuestionResponse extends ApiResponse {
    data: IQuestion[];
}
