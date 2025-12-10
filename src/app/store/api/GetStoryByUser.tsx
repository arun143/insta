

import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { StoryByUser } from "@/app/types/GetStoryByUser";

const baseURL = process.env.NEXT_PUBLIC_API_URL

export const getAllStory = createApi({
  reducerPath: "getAllStory",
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
    getAllStory: builder.query<StoryByUser, { token: string }>({
      query: ({ token }) => ({
        url: "get_story_by_user",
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

export const { useGetAllStoryQuery } = getAllStory;
