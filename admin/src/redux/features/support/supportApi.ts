import { baseApi } from "@/redux/api/baseApi";

export interface SupportSession {
  _id?: string;
  category: {
    _id: string;
    name: string;
  };
  user: string;
  isActive: boolean;
  meetingLink: string;
  supportStartTime: string;
  supportEndTime: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SupportRequest {
  category: string;
  user: string;
  isActive: boolean;
  meetingLink: string;
  supportStartTime: string;
  supportEndTime: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SupportSessionResponse {
    data: SupportSession[]
}

const supportApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // Create support session
           createSupportSession: builder.mutation<SupportSessionResponse, Partial<SupportRequest>>({
      query: (body) => ({
        url: "/support",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Support"],
    }),

    // Get all support sessions
    getSupportSessions: builder.query<SupportSessionResponse, void>({
      query: () => "/support",
      providesTags: ["Support"],
    }),

    // Get support by instructor ID
    getSupportByInstructorId: builder.query<SupportSessionResponse, string>({
        query: (instructorId) => `/support/${instructorId}`,
        providesTags: ["Support"],
    }),

    // Update support session status

    updateSupportStatus: builder.mutation<
      SupportSession,
      { id: string; isActive: boolean }
    >({
      query: ({ id, isActive }) => ({
        url: `/support/${id}`,
        method: "PATCH",
        body: { isActive },
      }),
      invalidatesTags: ["Support"],
    }),

      deleteSupportSession: builder.mutation<void, string>({
      query: (id) => ({
        url: `/support/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Support"],
    }),


    })
})

export const {
  useCreateSupportSessionMutation,
  useGetSupportSessionsQuery,
  useGetSupportByInstructorIdQuery,
  useUpdateSupportStatusMutation,
  useDeleteSupportSessionMutation
} = supportApi;

export default supportApi;