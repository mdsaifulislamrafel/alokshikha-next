

import { baseApi } from "@/redux/api/baseApi";


export interface IShippingFee {
    _id: string;
    shippingFee: number;
    shippingFeeOutside: number;
    shippingFeeInternational: number;
}

export interface ApiResponse {
    statusCode: number;
    message: string;
    data: IShippingFee;
}

const shippingFeeApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        // Get shipping fee 
        getShippingFee: builder.query<ApiResponse, void>({
            query: () => "/shipping-fee",
            providesTags: ["ShippingFee"]
        }),
    }),
});

export const {useGetShippingFeeQuery} = shippingFeeApi;

export default shippingFeeApi;