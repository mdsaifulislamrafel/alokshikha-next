
import { baseApi } from "@/redux/api/baseApi";
import { BookApiResponse } from "./bookTypes";

const bookApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({

    // Get all books
    getBooks: builder.query<BookApiResponse, void>({
      query: () => "/books",
      providesTags: ["Book"],
    }),

    
 
    // Get book by ID
    getBookById: builder.query({
       query: (id) => `/books/${id}`,
       providesTags: ["Book"]
    }),
  

  }),
});

export const {useGetBooksQuery, useGetBookByIdQuery} = bookApi;
export default bookApi;
