import { baseApi } from "@/redux/api/baseApi";
import {
  Video,
  PlaybackInfo,
  VideoManagementQuota,
  VideoInput,
  VideoError,
} from "./video.types";

const videoApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ── Get all videos ───────────────────────────────────────────────────────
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

    // ── Get videos by subcategory ────────────────────────────────────────────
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

    // ── Get single video by ID ───────────────────────────────────────────────
    getVideoById: builder.query<Video, string>({
      query: (id) => `/videos/${id}`,
      // Unwrap nested { data: Video } response from backend
      transformResponse: (response: { success: boolean; data: Video }) =>
        response.data,
      providesTags: (result, error, id) => [{ type: "Video", id }],
    }),

    // ── Get video playback info ──────────────────────────────────────────────
    getVideoPlaybackInfo: builder.query<PlaybackInfo, string>({
      query: (id) => `/videos/${id}/playback`,
      providesTags: (result, error, id) => [{ type: "Video", id }],
      transformErrorResponse: (response: any) => ({
        status: response.status,
        data: response.data || { message: "Failed to get playback info" },
      }),
    }),

    // ── Create video ─────────────────────────────────────────────────────────
    createVideo: builder.mutation<Video, FormData>({
      query: (formData) => ({
        url: "/videos",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: [
        { type: "Video", id: "LIST" },
        { type: "SubCategory", id: "LIST" },
      ],
      transformErrorResponse: (response: any) => {
        const errorData = response.data || {};
        return {
          status: response.status,
          data: {
            type: errorData.error || "server_error",
            message: errorData.message || "Video upload failed",
            quotaExceeded: errorData.error === "quota_limit_reached",
          } as VideoError,
        };
      },
    }),

    // ── Update video ─────────────────────────────────────────────────────────
    // Accepts FormData so it can carry an optional replacement video file
    updateVideo: builder.mutation<
      { success: boolean; message: string; data: Video },
      { id: string; data: FormData }
    >({
      query: ({ id, data }) => ({
        url: `/videos/${id}`,
        method: "PUT",
        body: data,
        // Do NOT set Content-Type — browser sets it with boundary for FormData
      }),
      // Optimistic update for getVideoById cache
      onQueryStarted: async ({ id }, { dispatch, queryFulfilled }) => {
        try {
          const { data: response } = await queryFulfilled;
          dispatch(
            videoApi.util.updateQueryData("getVideoById", id, () => response.data)
          );
        } catch {
          // Nothing to revert — we didn't optimistically update
        }
      },
      invalidatesTags: (result, error, { id }) => [
        { type: "Video", id },
        { type: "Video", id: "LIST" },
        { type: "SubCategory", id: "LIST" },
      ],
      transformErrorResponse: (response: any) => {
        const errorData = response.data || {};
        return {
          status: response.status,
          data: {
            type: errorData.error || "server_error",
            message: errorData.message || "Failed to update video",
          } as VideoError,
        };
      },
    }),

    // ── Delete video ─────────────────────────────────────────────────────────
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
      onQueryStarted: async (id, { dispatch, queryFulfilled }) => {
        const patchResult = dispatch(
          videoApi.util.updateQueryData("getVideos", undefined, (draft) =>
            draft.filter((video) => video._id !== id)
          )
        );
        try {
          await queryFulfilled;
        } catch {
          patchResult.undo();
        }
      },
    }),

    // ── Get video management quota ───────────────────────────────────────────
    getVideoManagementQuota: builder.query<VideoManagementQuota, void>({
      query: () => "/videos/manage/quota",
      providesTags: ["Video"],
    }),
  }),
});

export const {
  useGetVideosQuery,
  useGetVideosBySubcategoryQuery,
  useGetVideoByIdQuery,
  useGetVideoPlaybackInfoQuery,
  useCreateVideoMutation,
  useUpdateVideoMutation,
  useDeleteVideoMutation,
  useGetVideoManagementQuotaQuery,
  useLazyGetVideosQuery,
  useLazyGetVideoPlaybackInfoQuery,
} = videoApi;

export default videoApi;