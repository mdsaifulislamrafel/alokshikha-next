
import { baseApi } from "@/redux/api/baseApi";
import { GetUsersParams, ShippingFeeData, UpdateRoleRequest, UsersResponse } from "./adminTypes";

const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get all users
    getUsers: builder.query<UsersResponse, GetUsersParams>({
      query: (params) => {
        const { page, limit, search, role } = params;
        return {
          url: "/user/all-users",
          params: { page, limit, search, role },
        };
      },
      providesTags: ["User"],
    }),



    updateUserRole: builder.mutation<void, UpdateRoleRequest>({
      query: ({ userId, role }) => ({
        url: `/user/${userId}/role`,
        method: 'PATCH',
        body: { role },
      }),
      invalidatesTags: ['User'],
    }),

    deleteUser: builder.mutation<void, string>({
      query: (userId) => ({
        url: `/user/${userId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['User'],
    }),

    // Assigned category to instructor
    assignCategory: builder.mutation<void, { userId: string; categoryId: string }>({
      query: ({ userId, categoryId }) => ({
        url: "/user/assign-categories",
        method: "POST",
        body: { userId, categoryIds: [categoryId] },
      }),
      invalidatesTags: ["User"]
    }),

        // ✅ Get instructor info + assigned categories
    getInstructorWithCategories: builder.query<any, string>({
      query: (instructorId) => `/user/get-assigned-categories/${instructorId}`,
      providesTags: ["User"],
    }),

        removeAssignedCategory: builder.mutation<void, { userId: string; categoryId: string }>({
      query: ({ userId, categoryId }) => ({
        url: "/user/remove-assigned-category",
        method: "DELETE",
        body: { userId, categoryId },
      }),
      invalidatesTags: ["User"],
    }),

    getShippingFees: builder.query<ShippingFeeData, void>({
      query: () => "/shipping-fee",
      providesTags: ["ShippingFee"],
    }),

    updateShippingFees: builder.mutation<ShippingFeeData, ShippingFeeData>({
      query: (fees) => ({
        url: "/shipping-fee",
        method: "POST",
        body: fees,
      }),
      invalidatesTags: ["ShippingFee"],
    }),

  }),
});

export const {useGetUsersQuery, useUpdateUserRoleMutation, useDeleteUserMutation, useAssignCategoryMutation, useGetInstructorWithCategoriesQuery, useRemoveAssignedCategoryMutation, useGetShippingFeesQuery, useUpdateShippingFeesMutation} = adminApi;
export default adminApi