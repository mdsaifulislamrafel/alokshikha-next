import { baseApi } from "@/redux/api/baseApi";
import { IFilterResponse } from "./filterTypes";


const filterApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        // Creat a filter
        createFilter: builder.mutation<void, FormData>({
            query: (data) => ({
                url: "/filter",
                method: "POST",
                body: data
            }),
            invalidatesTags: ["Filter"]
        }),

        // Get all filters
        getFilters: builder.query<IFilterResponse, void>({
            query: () => "/filter",
            providesTags: ["Filter"]
        }),

        // Update filter by Id
        updateFilter: builder.mutation<void, {id: string, data: FormData}>({
            query: ({id, data}) => ({
                url: `/filter/${id}`,
                method: "PATCH",
                body: data
            }),
            invalidatesTags: ["Filter"]
        }),

        // Delete filter by ID
        deleteFilter: builder.mutation<void, string>({
            query: (id) => ({
                url: `/filter/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Filter"]
        }),

    })
});

export const {useGetFiltersQuery, useCreateFilterMutation, useDeleteFilterMutation, useUpdateFilterMutation} = filterApi;
export default filterApi;