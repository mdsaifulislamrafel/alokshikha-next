/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from '../../api/baseApi';
import type { BannerApiResponse } from './bannerTypes';

export const bannerApi = baseApi.injectEndpoints({

  endpoints: (builder) => ({
   

     getBanner: builder.query<BannerApiResponse, void>({
          query: () => "/banner",
          providesTags: ["Banner"],
        }),

  
    
  }),
});

export const { useGetBannerQuery } = bannerApi;
