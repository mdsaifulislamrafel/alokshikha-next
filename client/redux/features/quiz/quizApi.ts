import { baseApi } from "@/redux/api/baseApi";
import { QuestionResponse, QuizAttemptResponse, QuizResponse } from "./quizTypes";


export const quizApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ✅ Get quizzes by multiple categoryIds
    getQuizzesByCategory: builder.query<QuizResponse, string[]>({
      query: (categoryIds) => {
        // Handle array or string input
        const queryParam =
          Array.isArray(categoryIds) ? categoryIds.join(",") : categoryIds;

        return {
          url: `/quiz/category?categoryIds=${queryParam}`,
          method: "GET",
        };
      },
      providesTags: ["Quiz"],
    }),

    getUserQuizAttempts: builder.query<QuizAttemptResponse, void>({
        query: () => "/quiz/attempts",
        providesTags: ["Quiz"]
    }),

    getQuizQuestions: builder.query<QuestionResponse, string>({
        query: (quizId) => `/quiz/questions/${quizId}`,
        providesTags: ["Quiz"]
    }),


    submitQuizAttempt: builder.mutation({
       query: (data) => ({
        url: `/quiz/quizzes/${data.quizId}/attempt`,
        method: "POST",
        body: data
      }),
      invalidatesTags: ["Quiz"]
    }),

    getUserQuizAttemptByQuizId: builder.query({
        query: (quizId) => `/quiz/attempt/${quizId}`,
        providesTags: ["Quiz"]
    })




  }),
});

export const { useGetQuizzesByCategoryQuery, useGetUserQuizAttemptsQuery, useGetUserQuizAttemptByQuizIdQuery, useGetQuizQuestionsQuery, useSubmitQuizAttemptMutation } = quizApi;