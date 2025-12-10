import { AllReel } from '../../types/AllReel';
import { createApi,fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const baseURL = process.env.NEXT_PUBLIC_API_URL

export const getMyAllReels = createApi({
  reducerPath: "getMyAllReels",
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
    getMyAllReels: builder.query<AllReel, { token: string }>({
      query: ({ token }) => ({
        url: "all_my_reel_pagination",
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

export const { useGetMyAllReelsQuery } = getMyAllReels;
