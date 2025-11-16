import { baseApi } from "@/redux/api/baseApi";
import { BookApiResponse } from "./bookTypes";

const bookApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBooks: builder.query<BookApiResponse, void>({
      query: () => "/books",
      providesTags: ["Book"],
    }),

    createBook: builder.mutation<any[], FormData>({
      query: (formData) => ({
        url: "/books",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["Book"],
    }),

    updateBook: builder.mutation<any, { id: string; formData: FormData }>({
      query: ({ id, formData }) => ({
        url: `/books/${id}`,
        method: "PATCH",
        body: formData,
      }),
      invalidatesTags: ["Book"],
    }),

    deleteBook: builder.mutation<void, string>({
      query: (id) => ({
        url: `/books/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Book"],
    }),

  }),
});

export const {useGetBooksQuery, useCreateBookMutation, useUpdateBookMutation, useDeleteBookMutation} = bookApi;
export default bookApi;
