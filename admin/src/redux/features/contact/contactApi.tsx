import { baseApi } from "@/redux/api/baseApi";

export interface IMessage {
    _id: string;
    name: string;
    phone: string;
    message: string;
    createdAt: string;
}

export interface ApiResponse {
    statusCode: number;
    message: string;
    data: IMessage[]
}

const contactApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // Get all messages
        getMessages: builder.query<ApiResponse, void>({
            query:() => "/message",
            providesTags: ["Contact"]
        }),

        // Delete message by ID
        deleteMessage: builder.mutation<void, string>({
            query: (id) => ({
                url: `/message/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Contact"]
        }),
        
        // Send message
        sendMessage: builder.mutation<void, {name: string; phone: string; message: string}>({
            query: ({name, phone, message}) => ({
                url: `/message`,
                method: "POST",
                body: {name, phone, message}
            })
        })
    })
});

export const {useGetMessagesQuery, useDeleteMessageMutation, useSendMessageMutation} = contactApi;

export default contactApi;