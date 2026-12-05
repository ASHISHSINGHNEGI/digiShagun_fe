"use client";

import useSWR from "swr";
import { ApiError, fetcher } from "./api";
import type { User } from "./types";

export function useMe() {
  const { data, error, isLoading, mutate } = useSWR<{ user: User }>("/auth/me", fetcher, {
    shouldRetryOnError: false,
    revalidateOnFocus: false,
  });
  const signedOut = error instanceof ApiError && error.status === 401;
  return { user: data?.user ?? null, isLoading, signedOut, error: signedOut ? null : error, mutate };
}

/** Only allow same-site relative redirects (prevents open-redirect via ?next=). */
export function safeNext(next: string | null | undefined, fallback = "/dashboard"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
