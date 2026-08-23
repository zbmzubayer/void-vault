import { cookies } from "next/headers";

import { ENV_PUBLIC } from "@/config/env-public";
import { type ApiEndpoint, ApiError, type ApiRequestInit } from "@/types/api.types";

/**
 * A reusable, type-safe fetch function for making API requests in Next.js.
 *
 * It enhances the native `fetch` API by providing strong typing, automatic
 * JSON parsing, and robust error handling for non-2xx responses. This function
 * is compatible with Next.js App Router data fetching conventions, including
 * caching and revalidation.
 *
 * @template T The expected data type of the successful API response.
 * @param {ApiEndpoint} url The URL to fetch.
 * @param {RequestInit} [options] Optional `fetch` options (e.g., method, headers, body)
 * and Next.js-specific options like `next: { revalidate: 3600 }`.
 * @returns {Promise<T>} A promise that resolves to the fetched data, typed as `T`.
 * @throws {Error} Throws an error if the network request fails or the API
 * returns a non-2xx status code. The error message will include the status
 * and a message from the API response body if available.
 */
export async function apiFetchServer<T>(url: ApiEndpoint, options?: ApiRequestInit): Promise<T> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access")?.value;

  // Only set Content-Type to application/json if we're not sending FormData
  const isFormData = options?.body instanceof FormData;
  options?.body === undefined
    ? undefined
    : isFormData
      ? (options.body as FormData)
      : (options.body = JSON.stringify(options.body));

  const response = await fetch(`${ENV_PUBLIC.NEXT_PUBLIC_API_BASE_URL}${url}`, {
    // Set default headers, but allow them to be overridden
    headers: {
      ...options?.headers,
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
    },
    credentials: "include",
    ...options,
    body: options?.body as Request["body"],
  });

  if (!response.ok) {
    // Attempt to parse the error response for a more detailed message
    let errorBody: { message?: string } | null = null;
    try {
      errorBody = await response.json();
    } catch (_parseError) {
      // The error response wasn't JSON or was empty
      errorBody = null;
    }

    const errorMessage = errorBody?.message || response.statusText;
    throw new ApiError(response.status, errorMessage || `HTTP error! status: ${response.status}`, [
      errorMessage || `HTTP error! status: ${response.status}`,
    ]);
  }

  // Handle responses that don't have a body (e.g., HTTP 204)
  if (response.status === 204) {
    return undefined as unknown as T;
  }

  return (await response.json()) as T;
}
