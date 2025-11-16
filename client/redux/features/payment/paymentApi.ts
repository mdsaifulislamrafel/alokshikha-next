import { baseApi } from "@/redux/api/baseApi";
import { CreatePaymentPayload, IPayment } from "./paymentTypes";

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
    getPayments: builder.query<IPayment[], string>({
      query: () => ({
        url: "/payment",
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
  }),
});

export const {
  useCreatePaymentMutation,
  useGetPaymentsQuery,
  useGetPaymentByIdQuery,
} = paymentApi;

export default paymentApi;