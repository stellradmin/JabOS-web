"use client";

import { useQuery } from "@tanstack/react-query";
import { getUnreadCount } from "@/server/actions/messaging-actions";
import { queryKeys } from "@/lib/query-keys";

export function useUnreadCount(userId: string) {
  return useQuery({
    queryKey: queryKeys.messages.unreadCount(userId),
    queryFn: async () => {
      const result = await getUnreadCount();
      if (result.error) {
        throw new Error(result.error);
      }
      return result.data;
    },
    refetchInterval: 30000, // Refetch every 30 seconds for real-time feel
    staleTime: 20000, // Consider data stale after 20 seconds
  });
}
