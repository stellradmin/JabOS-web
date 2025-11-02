"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sendMessage } from "@/server/actions/messaging-actions";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

interface SendBulkMessageParams {
  recipientIds: string[];
  content: string;
  subject: string;
}

export function useSendBulkMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ recipientIds, content, subject }: SendBulkMessageParams) => {
      // Send message to each recipient
      const results = await Promise.all(
        recipientIds.map((recipientId) =>
          sendMessage({ recipientId, content, subject })
        )
      );

      const errors = results.filter((r) => r.error);
      if (errors.length > 0) {
        throw new Error(`Failed to send ${errors.length} messages`);
      }

      return results.map((r) => r.data);
    },

    onSuccess: (data, variables) => {
      const count = variables.recipientIds.length;
      toast.success(`Message sent to ${count} recipient${count > 1 ? "s" : ""}!`);

      // Invalidate all messages
      queryClient.invalidateQueries({
        queryKey: queryKeys.messages.all,
      });
    },

    onError: (error) => {
      toast.error(error.message || "Failed to send bulk message");
    },
  });
}
