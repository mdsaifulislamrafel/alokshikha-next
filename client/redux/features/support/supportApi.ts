import { baseApi } from "@/redux/api/baseApi";

export interface ISupport {
    _id: string;
category: {
    _id: string;
    name: string;
};
  isActive: boolean;
  meetingLink: string;
  supportStartTime: string;
  supportEndTime: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SupportResponse {
    statusCode: number;
    message: string;
    data: ISupport[]
}
const supportApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

      
        // Get all filters
        getSupports: builder.query<SupportResponse, void>({
            query: () => "/support",
            providesTags: ["Support"]
        }),

        

    })
});

export const {useGetSupportsQuery} = supportApi;
export default supportApi