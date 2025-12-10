

import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { OnlineUserList } from "@/app/types/OnlineUserList";

const baseURL = process.env.NEXT_PUBLIC_API_URL

export const getAllOnlineUser = createApi({
  reducerPath: "getAllOnlineUser",
  baseQuery: fetchBaseQuery({
    baseUrl: baseURL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as any)?.auth?.token;
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  
  endpoints: (builder) => ({
    getAllOnlineUser: builder.query<OnlineUserList, { token: string }>({
      query: ({ token }) => ({
        url: "online_user_list",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ token }), // Correct format
      }),
    }),
  }),
});

export const { useGetAllOnlineUserQuery } = getAllOnlineUser;
