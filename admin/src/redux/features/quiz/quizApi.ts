import { baseApi } from "@/redux/api/baseApi";
import {
  AddQuestionPayload,
  AttemptsResponse,
  CreateQuizRequest,
  CreateQuizResponse,
  GetQuizResponse,
  QuestionApiResponse,
  QuestionResponse,
  UpdateQuestionPayload,
} from "./quizTypes";

const quizApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Create Quiz
    createQuiz: builder.mutation<CreateQuizResponse, CreateQuizRequest>({
      query: (quizData) => ({
        url: "/quiz/create",
        method: "POST",
        body: quizData,
      }),
      invalidatesTags: ["Quiz"],
    }),

    // Get Admin/Instructor quizzes
    getQuiz: builder.query<GetQuizResponse, void>({
      query: () => "/quiz/admin-quizzes",
      providesTags: ["Quiz"],
    }),

    // Update Quiz by ID
    updateQuiz: builder.mutation({
        query: ({id, data}) => ({
          url: `/quiz/${id}`,
          method: "PUT",
          body: data
        }),
        invalidatesTags: ["Quiz"]
    }),

    // Delete Quiz by ID
    deleteQuiz: builder.mutation<void, string>({
      query: (id) => ({
        url: `/quiz/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Quiz"],
    }),

    //Get quiz attempts by quiz ID
    getQuizAttemps: builder.query<AttemptsResponse, string>({
      query: (id) => `/quiz/attempts/${id}`,
      providesTags: ["Quiz"],
    }),

    // Add a new question to a quiz
    addQuestion: builder.mutation<void, AddQuestionPayload>({
      query: (data) => ({
        url: "/quiz/questions",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Question"],
    }),

    // Get all questions by quiz ID
    getQuestionsByQuiz: builder.query<QuestionApiResponse, string>({
      query: (quizId: string) => `/quiz/questions/${quizId}`,
      providesTags: ["Question"],
    }),


    // Update single question
    updateQuestion: builder.mutation<void, UpdateQuestionPayload>({
      query: ({ id, ...body }) => ({
        url: `/quiz/question/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Question", "Quiz"], // optional cache invalidation
    }),

    // Delete single question
    deleteQuestion: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/quiz/question/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Question"],
    }),


  }),
});

export const {
  useGetQuizQuery,
  useCreateQuizMutation,
  useUpdateQuizMutation,
  useDeleteQuizMutation,
  useGetQuizAttempsQuery,
  useAddQuestionMutation,
  useGetQuestionsByQuizQuery,
  useUpdateQuestionMutation,
  useDeleteQuestionMutation,
} = quizApi;

export default quizApi;
