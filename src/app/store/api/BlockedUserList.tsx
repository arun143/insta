

import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { BlockUserList } from "@/app/types/BlockedUserList";

const baseURL = process.env.NEXT_PUBLIC_API_URL

export const getBlockedUserList = createApi({
  reducerPath: "getBlockedUserList",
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
    getBlockedUserList: builder.query<BlockUserList, { token: string }>({
      query: ({ token }) => ({
        url: "user_blocklist",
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

export const { useGetBlockedUserListQuery } = getBlockedUserList;
