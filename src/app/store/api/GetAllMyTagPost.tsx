import { AllTagPost } from '../../types/AllTagPost';
import { createApi,fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const baseURL = process.env.NEXT_PUBLIC_API_URL

export const getMyAllTagPost = createApi({
  reducerPath: "getMyAllTagPost",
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
    getMyAllTagPost: builder.query<AllTagPost, { token: string }>({
      query: ({ token }) => ({
        url: "all_my_tag_post_pagination",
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

export const { useGetMyAllTagPostQuery } = getMyAllTagPost;
