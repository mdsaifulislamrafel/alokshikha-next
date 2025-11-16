import { baseApi } from "@/redux/api/baseApi";
import { RootState } from "@/redux/store";
import axios from "axios";

const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

const pdfApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Upload PDF
   uploadPDF: builder.mutation<
  any,
  { formData: FormData; onUploadProgress?: (percent: number) => void }
>({
  queryFn: async ({ formData, onUploadProgress }, { getState }) => {
    try {
      // ⬇️ get token from Redux state
      const token = (getState() as RootState).auth.token;

      const res = await axios.post(`${baseUrl}/pdfs`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          ...(token ? { Authorization: `Bearer ${token}` } : {}), // ✅ send access token
        },
        withCredentials: true, // ✅ also send refreshToken cookie
        onUploadProgress: (progressEvent) => {
          if (onUploadProgress && progressEvent.total) {
            const percent = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            onUploadProgress(percent);
          }
        },
      });

      return { data: res.data };
    } catch (err: any) {
      return {
        error: {
          status: err.response?.status,
          data: err.response?.data,
        },
      };
    }
  },
}),

    // Get All PDFs
    getPDFs: builder.query<
      any[], // you can replace `any[]` with `IPdf[]` once you type it
      { instructorId?: string; category?: string; subcategory?: string } | void
    >({
      query: (params) => {
        let queryString = "";
        if (params) {
          const searchParams = new URLSearchParams();
          if(params.instructorId) searchParams.append("instructorId", params.instructorId);
          if (params.category) searchParams.append("category", params.category);
          if (params.subcategory)
            searchParams.append("subcategory", params.subcategory);
          queryString = `?${searchParams.toString()}`;
        }
        return `/pdfs${queryString}`;
      },
      providesTags: ["PDF"],
    }),
    
    // Get PDF by ID
     getPDFById: builder.query<any, string>({
      query: (id) => `/pdfs/${id}`,
      providesTags: ["PDF"]
    }),

    // Get PDF by Instructor
    getPdfsByInstructor: builder.query({
      query: (instructorId: string) => ({
        url: `/pdfs/instructor/${instructorId}`,
        method: "GET",
      }),
      providesTags: ["PDF"],
    }),

    // Edit pdf
    updatePDF: builder.mutation<
      any, // 👈 you can replace with your own response type
      { id: string; data: FormData } // 👈 request type
    >({
      query: ({ id, data }) => ({
        url: `/pdfs/${id}`, // ✅ matches your Express route
        method: "PATCH",
        body: data, // since you likely use `FormData` for file/pdf upload
      }),
      invalidatesTags: ["PDF"], // 👈 optional: if you want to refetch PDFs list
    }),

    // Delete PDF
    deletePDF: builder.mutation<void, string>({
      query: (id) => ({
        url: `/pdfs/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["PDF"],
    }),
  }),
});

export const { useGetPDFsQuery, useGetPDFByIdQuery, useGetPdfsByInstructorQuery, useUploadPDFMutation, useUpdatePDFMutation, useDeletePDFMutation } =
  pdfApi;
export default pdfApi;
