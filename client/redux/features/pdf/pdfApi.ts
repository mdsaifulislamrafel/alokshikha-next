import { baseApi } from "@/redux/api/baseApi";


const pdfApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
 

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

  }),
});

export const { useGetPDFsQuery, useGetPDFByIdQuery, useGetPdfsByInstructorQuery, useLazyGetPDFByIdQuery } = pdfApi;
export default pdfApi;
