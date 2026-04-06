import { baseApi } from "@/redux/api/baseApi";
import {
  QuestionResponse,
  QuizAttemptResponse,
  QuizResponse,
} from "./quizTypes";

export const quizApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get published quizzes by categoryIds
    getQuizzesByCategory: builder.query<QuizResponse, string[]>({
      query: (categoryIds) => {
        const queryParam = Array.isArray(categoryIds)
          ? categoryIds.join(",")
          : categoryIds;
        return {
          url: `/quiz/category?categoryIds=${queryParam}`,
          method: "GET",
        };
      },
      providesTags: ["Quiz"],
    }),

    // Get all attempts for the current user (multiple per quiz allowed)
    getUserQuizAttempts: builder.query<QuizAttemptResponse, void>({
      query: () => "/quiz/attempts",
      providesTags: ["Quiz"],
    }),

    // Get all attempts for a specific quiz (returns array — multiple attempts)
    getUserQuizAttemptByQuizId: builder.query<{ data: any[] }, string>({
      query: (quizId) => `/quiz/attempt/${quizId}`,
      providesTags: ["Quiz"],
    }),

    // Get quiz questions (includes image + explanation fields)
    getQuizQuestions: builder.query<QuestionResponse, string>({
      query: (quizId) => `/quiz/questions/${quizId}`,
      providesTags: ["Quiz"],
    }),

    // Submit a quiz attempt
    submitQuizAttempt: builder.mutation({
      query: (data) => ({
        url: `/quiz/quizzes/${data.quizId}/attempt`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Quiz"],
    }),
  }),
});

export const {
  useGetQuizzesByCategoryQuery,
  useGetUserQuizAttemptsQuery,
  useGetUserQuizAttemptByQuizIdQuery,
  useGetQuizQuestionsQuery,
  useSubmitQuizAttemptMutation,
} = quizApi;