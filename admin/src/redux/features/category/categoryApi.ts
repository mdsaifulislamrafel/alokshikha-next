import { baseApi } from "@/redux/api/baseApi";
import { CategoryApiResponse, ICategory } from "./category.types";


const categoryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get all categories
    getCategories: builder.query<ICategory[], void>({
      query: () => "/categories",
      providesTags: ["Category"],
    }),

    // Get category by ID
    getCategoryById: builder.query<ICategory, string>({
      query: (id) => `/categories/${id}`,
      providesTags: ["Category"],
    }),

    // Create category
    createCategory: builder.mutation<ICategory, FormData>({
      query: (formData) => ({
        url: "/categories",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["Category"],
    }),

    // Update category
    updateCategory: builder.mutation<ICategory, { id: string; formData: FormData }>({
      query: ({ id, formData }) => ({
        url: `/categories/${id}`,
        method: "PUT",
        body: formData,
      }),
      invalidatesTags: ["Category"],
    }),

    // Delete category
    deleteCategory: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/categories/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Category"],
    }),

    // Get category subcategories
    getCategorySubcategories: builder.query<any[], string>({
      query: (id) => `/categories/${id}/subcategories`,
      providesTags: ["Category"],
    }),
  }),
})

export const {
  useGetCategoriesQuery,
  useGetCategoryByIdQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useGetCategorySubcategoriesQuery,
} = categoryApi

export default categoryApi
