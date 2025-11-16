import { baseApi } from "@/redux/api/baseApi";
import { ISubcategory, SubcategoryInput } from "./subcategory.types";

const subcategoryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get all subcategories
    getSubcategories: builder.query<ISubcategory[], void>({
      query: () => "/subcategories",
      providesTags: ["SubCategory"],
    }),

    // Get subcategory by ID
    getSubcategoryById: builder.query<ISubcategory, string>({
      query: (id) => `/subcategories/${id}`,
      providesTags: ["SubCategory"],
    }),

    // Create subcategory
    createSubcategory: builder.mutation<ISubcategory, SubcategoryInput>({
      query: (data) => ({
        url: "/subcategories",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["SubCategory", "Category"],
    }),

    // Update subcategory
    updateSubcategory: builder.mutation<
      ISubcategory,
      { id: string; data: SubcategoryInput }
    >({
      query: ({ id, data }) => ({
        url: `/subcategories/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["SubCategory", "Category"],
    }),

    // Delete subcategory
    deleteSubcategory: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/subcategories/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["SubCategory", "Category"],
    }),

    // Get subcategory videos
    getSubcategoryVideos: builder.query<any[], string>({
      query: (id) => `/subcategories/${id}/videos`,
      providesTags: ["SubCategory"],
    }),

    // Check duplicate subcategory
    checkDuplicateSubcategory: builder.query<
      { isDuplicate: boolean },
      { categoryId: string; name: string; excludeId?: string }
    >({
      query: ({ categoryId, name, excludeId }) => {
        const params = new URLSearchParams({ categoryId, name });
        if (excludeId) params.append("excludeId", excludeId);
        return `/subcategories/check-duplicate?${params.toString()}`;
      },
    }),
  }),
});

export const {
  useGetSubcategoriesQuery,
  useGetSubcategoryByIdQuery,
  useCreateSubcategoryMutation,
  useUpdateSubcategoryMutation,
  useDeleteSubcategoryMutation,
  useGetSubcategoryVideosQuery,
  useCheckDuplicateSubcategoryQuery,
} = subcategoryApi;

export default subcategoryApi;