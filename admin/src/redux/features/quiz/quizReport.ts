import { baseApi } from "@/redux/api/baseApi";

const quizReportApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // All quizzes with stats (overview dashboard)
    getQuizOverview: builder.query<any, void>({
      query: () => "/quiz/report/overview",
      providesTags: ["Quiz"],
    }),
    getAllUsersExport: builder.query<any, void>({
      query: () => "/quiz/report/export-all",
      providesTags: ["Quiz"],
    }),

    // All students who attempted a quiz (leaderboard)
    getQuizStudentReport: builder.query<any, string>({
      query: (quizId) => `/quiz/report/${quizId}/students`,
      providesTags: ["Quiz"],
    }),

    // One student's full attempt detail for a quiz
    getStudentAttemptDetail: builder.query<
      any,
      { quizId: string; userId: string }
    >({
      query: ({ quizId, userId }) => `/quiz/report/${quizId}/student/${userId}`,
      providesTags: ["Quiz"],
    }),

    // Export-ready flat rows for Excel
    getQuizExportData: builder.query<any, string>({
      query: (quizId) => `/quiz/report/${quizId}/export`,
      providesTags: ["Quiz"],
    }),
  }),
});

export const {
  useGetQuizOverviewQuery,
  useGetQuizStudentReportQuery,
  useGetStudentAttemptDetailQuery,
  useGetQuizExportDataQuery,
  useGetAllUsersExportQuery
} = quizReportApi;

export default quizReportApi;
