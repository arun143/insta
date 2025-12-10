

import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { BookmarkPostList } from "@/app/types/BookmarkPostList";

const baseURL = process.env.NEXT_PUBLIC_API_URL

export const getBookmarkPostList = createApi({
  reducerPath: "getBookmarkPostList",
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
    getBookmarkPostList: builder.query<BookmarkPostList, { token: string }>({
      query: ({ token }) => ({
        url: "bookmark_post_list",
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

export const { useGetBookmarkPostListQuery } = getBookmarkPostList;
