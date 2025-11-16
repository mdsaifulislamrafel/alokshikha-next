import { baseApi } from "@/redux/api/baseApi";


const contactApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        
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

export const {useSendMessageMutation} = contactApi;

export default contactApi;