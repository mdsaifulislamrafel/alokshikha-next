
import { baseApi } from "@/redux/api/baseApi"
import { CategoryApiResponse, ICategory } from "./category.types"



const categoryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get all categories
    getCategories: builder.query<ICategory[], void>({
      query: () => "/categories",
      providesTags: ["Category"],
    }),

    // Get category by ID
    getCategoryById: builder.query<CategoryApiResponse<ICategory>, string>({
      query: (id) => `/categories/${id}`,
      providesTags: ["Category"],
    })
  }),
})

export const {
  useGetCategoriesQuery,
  useGetCategoryByIdQuery,
} = categoryApi

export default categoryApi



