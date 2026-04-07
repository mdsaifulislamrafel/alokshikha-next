import { baseApi } from "@/redux/api/baseApi";
import {
  ApiResponse,
  CreatePaymentPayload,
  IPayment,
  ItemTypeResponse,
} from "./paymentTypes";

const paymentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ✅ Create Payment
    createPayment: builder.mutation<void, CreatePaymentPayload>({
      query: (paymentData) => ({
        url: "/payment",
        method: "POST",
        body: paymentData,
      }),
      invalidatesTags: ["Payment"],
    }),

    // ✅ Get all Payments (admin or user-specific depending on backend logic)
    getPayments: builder.query<IPayment[], void>({
      query: () => ({
        url: "/payment",
        method: "GET",
      }),
      providesTags: ["Payment"],
    }),

    // ✅ Get Payments by item type (admin or user-specific depending on backend logic)
    getPaymentsByItemType: builder.query<
      ItemTypeResponse,
      { itemType: string; page: number; search?: string; filterDate?: string }
    >({
      query: ({ itemType, page, search = "", filterDate = "" }) => ({
        url: `/payment/item-type?itemType=${itemType}&page=${page}&search=${search}&limit=10&filterDate=${filterDate}`,
        method: "GET",
      }),
      providesTags: ["Payment"],
    }),

    // ✅ Get Single Payment by ID
    getPaymentById: builder.query<IPayment[], string>({
      query: (id) => ({
        url: `/payment/${id}`,
        method: "GET",
      }),
      providesTags: ["Payment"],
    }),

    getPaymentByStatus: builder.query<ApiResponse, void>({
      query: () => ({
        url: `/payment/status?status=approved,delivered`,
        method: "GET",
      }),
      providesTags: ["Payment"],
    }),

    getPdfPaymentsByInstructor: builder.query<ApiResponse, void>({
      query: () => ({
        url: "/payment/instructor",
        method: "GET",
      }),
      providesTags: ["Payment"],
    }),

    updatePaymentDetails: builder.mutation<
      void,
      {
        id: string;
        paymentMethod?: string;
        transactionId?: string;
        paymentNumber?: string;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/payment/${id}/details`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Payment"],
    }),
    deletePayment: builder.mutation<void, string>({
      query: (id) => ({
        url: `/payment/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Payment"],
    }),

    updateOrderStatus: builder.mutation<void, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `/payment/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Payment"],
    }),
  }),
});

export const {
  useCreatePaymentMutation,
  useGetPaymentsQuery,
  useGetPaymentsByItemTypeQuery,
  useGetPaymentByIdQuery,
  useGetPaymentByStatusQuery,
  useGetPdfPaymentsByInstructorQuery,
  useUpdateOrderStatusMutation,
  useUpdatePaymentDetailsMutation,
  useDeletePaymentMutation,
} = paymentApi;

// export defaPaymentDetailsMutation,
//   useUpdateult paymentApi;
