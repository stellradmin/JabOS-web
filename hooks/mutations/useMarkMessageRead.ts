"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { markMessageRead } from "@/server/actions/messaging-actions";
import { queryKeys } from "@/lib/query-keys";

interface MarkMessageReadParams {
  messageId: string;
  userId: string;
}

export function useMarkMessageRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: MarkMessageReadParams) => {
      const result = await markMessageRead(data);
      if (result.error) {
        throw new Error(result.error);
      }
      return result.data;
    },

    onSuccess: (data, variables) => {
      // Invalidate unread count
      queryClient.invalidateQueries({
        queryKey: queryKeys.messages.unreadCount(variables.userId),
      });

      // Invalidate messages list
      queryClient.invalidateQueries({
        queryKey: queryKeys.messages.all,
      });
    },

    // Silent mutation - no toast notification
    onError: (error) => {
      console.error("Failed to mark message as read:", error);
    },
  });
}
