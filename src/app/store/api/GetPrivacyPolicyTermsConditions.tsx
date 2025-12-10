import { PrivacyPolicyTermsConditions } from '../../types/PrivacyPolicyTermsConditions';
import { createApi,fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const baseURL = process.env.NEXT_PUBLIC_API_URL

export const getPolicy = createApi({
  reducerPath: "getPolicy",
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
    getPolicy: builder.query<PrivacyPolicyTermsConditions, { token: string }>({
      query: ({ token }) => ({
        url: "get_privacy_policy",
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

export const { useGetPolicyQuery } = getPolicy;
