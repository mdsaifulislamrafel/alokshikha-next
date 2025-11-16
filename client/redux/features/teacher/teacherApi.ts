import { baseApi } from "@/redux/api/baseApi";
import { ITeacher, IUpdateTeacher, TeacherApiResponse } from "./teacher.type";


export const teacherApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Create teacher
    addTeacher: builder.mutation<TeacherApiResponse, FormData>({
      query: (formData) => ({
        url: "/teacher",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["Teacher"],
    }),

    // Get all teachers
    getAllTeachers: builder.query<TeacherApiResponse, void>({
      query: () => "/teacher",
      providesTags: ["Teacher"],
    }),

    // Get single teacher
    getSingleTeacher: builder.query<ITeacher, string>({
      query: (id) => `/teacher/${id}`,
      providesTags: ["Teacher"],
    }),

    // Update teacher
    updateTeacher: builder.mutation<ITeacher, { id: string; data: IUpdateTeacher }>({
      query: ({ id, data }) => ({
        url: `/teacher/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Teacher"],
    }),

    // Delete teacher
    deleteTeacher: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/teacher/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Teacher"],
    }),
  }),
});

// -------------------- Hooks --------------------
export const {
  useAddTeacherMutation,
  useGetAllTeachersQuery,
  useGetSingleTeacherQuery,
  useUpdateTeacherMutation,
  useDeleteTeacherMutation,
} = teacherApi;

export default teacherApi;
