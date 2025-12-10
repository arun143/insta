import { TrendingHashtag } from '../../types/HashtagList';
import { createApi,fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const baseURL = process.env.NEXT_PUBLIC_API_URL

export const getAllHashtag = createApi({
  reducerPath: "getAllHashtag",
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
    getAllHashtag: builder.query<TrendingHashtag, { token: string }>({
      query: ({ token }) => ({
        url: "get_most_popular_hashtag",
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

export const { useGetAllHashtagQuery } = getAllHashtag;
