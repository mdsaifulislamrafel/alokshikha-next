import { baseApi } from "@/redux/api/baseApi";
import {
  AddQuestionPayload,
  AttemptsResponse,
  CreateQuizRequest,
  CreateQuizResponse,
  GetQuizResponse,
  QuestionApiResponse,
  UpdateQuestionPayload,
} from "./quizTypes";

const quizApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ── Create Quiz (always draft) ─────────────────────────────────────────
    createQuiz: builder.mutation<CreateQuizResponse, CreateQuizRequest>({
      query: (quizData) => ({
        url: "/quiz/create",
        method: "POST",
        body: quizData,
      }),
      invalidatesTags: ["Quiz"],
    }),

    // ── Get Admin/Instructor quizzes (draft + published) ───────────────────
    getQuiz: builder.query<GetQuizResponse, void>({
      query: () => "/quiz/admin-quizzes",
      providesTags: ["Quiz"],
    }),

    // ── Update Quiz ────────────────────────────────────────────────────────
    updateQuiz: builder.mutation({
      query: ({ id, data }) => ({
        url: `/quiz/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Quiz"],
    }),

    // ── Toggle Publish/Draft ───────────────────────────────────────────────
    togglePublish: builder.mutation<{ message: string; data: any }, string>({
      query: (id) => ({
        url: `/quiz/${id}/publish`,
        method: "PUT",
      }),
      invalidatesTags: ["Quiz"],
    }),

    // ── Delete Quiz ────────────────────────────────────────────────────────
    deleteQuiz: builder.mutation<void, string>({
      query: (id) => ({
        url: `/quiz/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Quiz"],
    }),

    // ── Get quiz attempts by quiz ID ───────────────────────────────────────
    getQuizAttemps: builder.query<AttemptsResponse, string>({
      query: (id) => `/quiz/attempts/${id}`,
      providesTags: ["Quiz"],
    }),

    // ── Add Question (FormData — supports image) ───────────────────────────
    addQuestion: builder.mutation<void, FormData>({
      query: (formData) => ({
        url: "/quiz/questions",
        method: "POST",
        body: formData,
        // Do NOT set Content-Type — browser sets it with boundary for FormData
      }),
      invalidatesTags: ["Question"],
    }),

    // ── Get all questions by quiz ID ───────────────────────────────────────
    getQuestionsByQuiz: builder.query<QuestionApiResponse, string>({
      query: (quizId: string) => `/quiz/questions/${quizId}`,
      providesTags: ["Question"],
    }),

    // ── Update question (FormData — supports image) ────────────────────────
    updateQuestion: builder.mutation<void, { id: string; formData: FormData }>({
      query: ({ id, formData }) => ({
        url: `/quiz/question/${id}`,
        method: "PATCH",
        body: formData,
      }),
      invalidatesTags: ["Question", "Quiz"],
    }),

    // ── Delete Question ────────────────────────────────────────────────────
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
  useTogglePublishMutation,   // ← NEW
  useDeleteQuizMutation,
  useGetQuizAttempsQuery,
  useAddQuestionMutation,
  useGetQuestionsByQuizQuery,
  useUpdateQuestionMutation,
  useDeleteQuestionMutation,
} = quizApi;

export default quizApi;