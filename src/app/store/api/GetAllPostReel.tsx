

import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { GetAllPost } from "@/app/types/GetAllPostReels";

const baseURL = process.env.NEXT_PUBLIC_API_URL

export const getAllPostReel = createApi({
  reducerPath: "getAllPostReel",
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
    getAllPostReels: builder.query<GetAllPost, { token: string }>({
      query: ({ token }) => ({
        url: "get_all_latest_reel_and_post",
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

export const { useGetAllPostReelsQuery } = getAllPostReel;
