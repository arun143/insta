import { MyHighlight } from '../../types/MyStoryHighlight';
import { createApi,fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const baseURL = process.env.NEXT_PUBLIC_API_URL

export const getMyStoryHighlight = createApi({
  reducerPath: "getMyStoryHighlight",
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
    getMyStoryHighlight: builder.query<MyHighlight, { token: string }>({
      query: ({ token }) => ({
        url: "my_story_hightlight",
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

export const { useGetMyStoryHighlightQuery } = getMyStoryHighlight;
