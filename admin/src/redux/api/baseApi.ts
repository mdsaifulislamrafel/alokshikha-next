import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query"
import { RootState } from "../store"
import { logout, setUser } from "../features/auth/authSlice"

const baseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5006/api",
  credentials: "include", 
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token
    if (token) {
      headers.set("Authorization", `Bearer ${token}`)
    }
    return headers
  },
})

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions
) => {
  let result = await baseQuery(args, api, extraOptions)

  // If access token is expired, attempt to refresh it
  if (result.error && result.error.status === 401) {
    console.warn("Access token expired. Attempting to refresh...")

    const refreshResult = await baseQuery(
      {
        url: "/auth/refresh-token",
        method: "POST",
      },
      api,
      extraOptions
    )

    if (refreshResult.data && (refreshResult.data as any).data) {
      const refreshData = refreshResult.data as {
        success: boolean
        data: string // The new access token
      }

      if (refreshData.success && refreshData.data) {
        const state = api.getState() as RootState
        const currentUser = state.auth.user

        if (currentUser) {
          api.dispatch(
            setUser({
              user: currentUser,
              token: refreshData.data,
            })
          )

          // Retry the original request with the new token
          result = await baseQuery(args, api, extraOptions)
        }
      } else {
        console.error("Refresh token failed (invalid data). Logging out.")
        // ✅ Call logout API mutation
        await baseQuery(
          {
            url: "/auth/logout",
            method: "POST",
          },
          api,
          extraOptions
        )
        api.dispatch(logout())
        if (typeof window !== "undefined") {
          window.location.href = "/"
        }
      }
    } else {
      // Refresh token itself is expired or invalid
      console.error("Refresh token error or expired. Logging out.")
      await baseQuery(
        {
          url: "/auth/logout",
          method: "POST",
        },
        api,
        extraOptions
      )
      api.dispatch(logout())
      if (typeof window !== "undefined") {
        window.location.href = "/"
      }
    }
  }

  return result
}

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "User",
    "Teacher",
    "Category",
    "SubCategory",
    "Product",
    "Order",
    "Payment",
    "ShippingFee",
    "Banner",
    "Video",
    "PDF",
    "Book",
    "Support",
    "Quiz",
    "Question",
    "Filter",
    "Contact",
    "Notice",
  ],
  endpoints: (builder) => ({
    // This refreshToken mutation is used internally by baseQueryWithReauth
    refreshToken: builder.mutation<{ success: boolean; data: string }, void>({
      query: () => ({
        url: "/auth/refresh-token",
        method: "POST",
      }),
    }),
  }),
})

export const {
  middleware: apiMiddleware,
  reducer: apiReducer,
  reducerPath: apiReducerPath,
  useRefreshTokenMutation,
} = baseApi