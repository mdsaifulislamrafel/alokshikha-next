import { baseApi } from "../../api/baseApi"
import type {
  ISubcategory,
  SubcategoryApiResponse,
} from "./subcategory.types"

const subcategoryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get all subcategories
    getSubCategories: builder.query<SubcategoryApiResponse<ISubcategory[]>, string | undefined>({
      query: (categoryId) => ({
        url: "/subcategories",
        params: categoryId ? { categoryId } : {},
      }),
      providesTags: ["SubCategory"],
    }),

    // Get subcategory by ID
    getSubCategoryById: builder.query<SubcategoryApiResponse<ISubcategory>, string>({
      query: (id) => `/subcategories/${id}`,
      providesTags: ["SubCategory"],
    }),

    // get subcategory videos
    getSubCategoryVideos: builder.query({
        query: (id) => `/subcategories/${id}/videos`,
        providesTags: ["SubCategory"]
    }),
    
  }),
})

export const {
  useGetSubCategoriesQuery,
  useGetSubCategoryByIdQuery,
} = subcategoryApi

export default subcategoryApi
