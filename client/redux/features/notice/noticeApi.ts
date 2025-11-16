// redux/api/noticeApi.ts
import { baseApi } from "@/redux/api/baseApi";

export interface PDFFile {
  url: string;
  publicId: string;
  originalName: string;
  mimeType: string;
  size: number;
}

export interface INotice {
  _id: string;
  title: string;
  description: string;
  pdfFile?: PDFFile;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNoticePayload {
  title: string;
  description: string;
}

export interface UpdateNoticePayload {
  title?: string;
  description?: string;
}

export interface NoticeApiResponse {
  statusCode: number;
  message: string;
  data: INotice;
}

export interface NoticesApiResponse {
  statusCode: number;
  message: string;
  data: INotice[];
}

export interface MessageResponse {
  statusCode: number;
  message: string;
  data: null;
}

export const noticeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    
    // Get all notices
   getNotices: builder.query<NoticesApiResponse, void>({
      query: () => ({
        url: "/notice",
        method: "GET",
        headers: {
          'x-skip-auth': 'true',
        },
      }),
      providesTags: ['Notice'],
    }),

    // Get single notice by ID
    getNoticeById: builder.query<NoticeApiResponse, string>({
      query: (id) => ({
        url: `/notice/${id}`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [{ type: "Notice", id }],
    }),

    // Create new notice
    createNotice: builder.mutation<NoticeApiResponse, FormData>({
      query: (formData) => ({
        url: "/notice",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["Notice"],
    }),

    // Update notice
    updateNotice: builder.mutation<NoticeApiResponse, { id: string; formData: FormData }>({
      query: ({ id, formData }) => ({
        url: `/notice/${id}`,
        method: "PATCH",
        body: formData,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        "Notice",
        { type: "Notice", id },
      ],
    }),

    // Delete notice
    deleteNotice: builder.mutation<MessageResponse, string>({
      query: (id) => ({
        url: `/notice/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        "Notice",
        { type: "Notice", id },
      ],
    }),

    // Remove PDF from notice
    removePDFFromNotice: builder.mutation<NoticeApiResponse, string>({
      query: (id) => ({
        url: `/notice/${id}/pdf`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        "Notice",
        { type: "Notice", id },
      ],
    }),
  }),
  overrideExisting: true, 
});

export const {
  useGetNoticesQuery,
  useGetNoticeByIdQuery,
  useCreateNoticeMutation,
  useUpdateNoticeMutation,
  useDeleteNoticeMutation,
  useRemovePDFFromNoticeMutation,
} = noticeApi;

export default noticeApi;