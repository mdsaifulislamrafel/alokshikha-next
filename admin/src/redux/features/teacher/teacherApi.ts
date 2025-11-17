import { baseApi } from "@/redux/api/baseApi";

// -------------------- Types --------------------
export interface ITeacher {
  _id: string;
  name: string;
  subject: string;
  image: string;
}

export interface TeacherApiResponse {
  statusCode: number;
  message: string;
  data: ITeacher[];
}

export interface SingleTeacherApiResponse {
  statusCode: number;
  message: string;
  data: ITeacher;
}

export interface ICreateTeacher {
  name: string;
  subject: string;
  image: File | string;
}

export interface IUpdateTeacher {
  name?: string;
  subject?: string;
  image?: File | string;
}

// -------------------- API Slice --------------------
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
    getSingleTeacher: builder.query<SingleTeacherApiResponse, string>({
      query: (id) => `/teacher/${id}`,
      providesTags: ["Teacher"],
    }),

    // Update teacher - Changed to accept FormData
    updateTeacher: builder.mutation<SingleTeacherApiResponse, { id: string; data: FormData }>({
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