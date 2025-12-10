

import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { Language } from "@/app/types/Language";

const baseURL = process.env.NEXT_PUBLIC_API_URL

export const getAllLanguage = createApi({
  reducerPath: "getAllLanguage",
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
    getAllLanguage: builder.query<Language, { token: string }>({
      query: ({ token }) => ({
        url: "listAllLanguages",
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

export const { useGetAllLanguageQuery } = getAllLanguage;
