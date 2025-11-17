/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from '../../api/baseApi';
import type { BannerApiResponse } from './bannerTypes';

export const bannerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createBanner: builder.mutation({
      query: (data) => {
        const formData = new FormData();
        
        formData.append('bannerImage', data.bannerImage);
        formData.append("bannerCategory", data.category);
        formData.append("bannerOffer", data.discount);

        if (data.bannerSubCategory) {
          formData.append("bannerSubCategory", data.subCategory);
        }
        
        return {
          url: '/banner',
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: ["Banner"]
    }),

    getBanner: builder.query<BannerApiResponse, void>({
      query: () => "/banner",
      providesTags: ["Banner"],
    }),

    updateBanner: builder.mutation<BannerApiResponse, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/banner/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ["Banner"]
    }),

    deleteBanner: builder.mutation<void, string>({
      query: (id) => ({
        url: `/banner/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Banner"],
    }),
  }),
});

export const { 
  useCreateBannerMutation, 
  useGetBannerQuery, 
  useUpdateBannerMutation,
  useDeleteBannerMutation 
} = bannerApi;