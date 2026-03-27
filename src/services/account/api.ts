"use client";

export function useGetCurrentUserQuery(): { data?: { id: string } } {
  return { data: { id: "current-user" } };
}
