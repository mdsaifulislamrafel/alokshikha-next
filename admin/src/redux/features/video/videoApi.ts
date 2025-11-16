
import { baseApi } from "@/redux/api/baseApi";
import { 
  Video, 
  PlaybackInfo, 
  VideoManagementQuota, 
  VideoInput,
  VideoError 
} from "./video.types";

const videoApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get all videos
    getVideos: builder.query<Video[], { subcategoryId?: string } | void>({
      query: (params) => {
        if (params && params.subcategoryId) {
          return `/videos?subcategoryId=${params.subcategoryId}`;
        }
        return "/videos";
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({ type: "Video" as const, id: _id })),
              { type: "Video", id: "LIST" },
            ]
          : [{ type: "Video", id: "LIST" }],
    }),

    // Get videos by subcategory
    getVideosBySubcategory: builder.query<Video[], string>({
      query: (subcategoryId) => `/subcategories/${subcategoryId}/videos`,
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({ type: "Video" as const, id: _id })),
              { type: "Video", id: "LIST" },
            ]
          : [{ type: "Video", id: "LIST" }],
    }),

    // Get video playback info
    getVideoPlaybackInfo: builder.query<PlaybackInfo, string>({
      query: (id) => `/videos/${id}/playback`,
      providesTags: (result, error, id) => [{ type: "Video", id }],
      // Add error handling
      transformErrorResponse: (response: any) => {
        return {
          status: response.status,
          data: response.data || { message: "Failed to get playback info" }
        };
      },
    }),

    // Create video
    createVideo: builder.mutation<Video, FormData>({
      query: (formData) => ({
        url: "/videos",
        method: "POST",
        body: formData,
        // Don't set Content-Type header, let the browser handle it for FormData
      }),
      invalidatesTags: [
        { type: "Video", id: "LIST" },
        { type: "SubCategory", id: "LIST" },
      ],
      // Transform error response to handle specific error types
      transformErrorResponse: (response: any) => {
        const errorData = response.data || {};
        return {
          status: response.status,
          data: {
            type: errorData.error || 'server_error',
            message: errorData.message || "Video upload failed",
            quotaExceeded: errorData.error === 'quota_limit_reached'
          } as VideoError
        };
      },
    }),

    // Delete video
    deleteVideo: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/videos/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, id) => [
        { type: "Video", id },
        { type: "Video", id: "LIST" },
        { type: "SubCategory", id: "LIST" },
      ],
      // Optimistic update
      onQueryStarted: async (id, { dispatch, queryFulfilled }) => {
        // Optimistically update the cache
        const patchResult = dispatch(
          videoApi.util.updateQueryData("getVideos", undefined, (draft) => {
            return draft.filter((video) => video._id !== id);
          })
        );
        
        try {
          await queryFulfilled;
        } catch {
          // Revert optimistic update on error
          patchResult.undo();
        }
      },
    }),

    // Get video management quota
    getVideoManagementQuota: builder.query<VideoManagementQuota, void>({
      query: () => "/videos/manage/quota",
      providesTags: ["Video"],
    }),

    // Get single video by ID
    getVideoById: builder.query<Video, string>({
      query: (id) => `/videos/${id}`,
      providesTags: (result, error, id) => [{ type: "Video", id }],
    }),

    // Update video (if you need to add this endpoint later)
    updateVideo: builder.mutation<Video, { id: string; data: Partial<VideoInput> }>({
      query: ({ id, data }) => ({
        url: `/videos/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Video", id },
        { type: "Video", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetVideosQuery,
  useGetVideosBySubcategoryQuery,
  useGetVideoPlaybackInfoQuery,
  useCreateVideoMutation,
  useDeleteVideoMutation,
  useGetVideoManagementQuotaQuery,
  useGetVideoByIdQuery,
  useUpdateVideoMutation,
  // For manual cache invalidation
  useLazyGetVideosQuery,
  useLazyGetVideoPlaybackInfoQuery,
} = videoApi;

export default videoApi;