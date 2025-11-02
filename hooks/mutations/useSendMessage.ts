"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sendMessage } from "@/server/actions/messaging-actions";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

interface SendMessageParams {
  recipientId: string;
  content: string;
  subject?: string;
  parentId?: string;
}

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: SendMessageParams) => {
      const result = await sendMessage(data);
      if (result.error) {
        throw new Error(result.error);
      }
      return result.data;
    },

    onSuccess: (data, variables) => {
      toast.success("Message sent successfully!");

      // Invalidate messages for both sender and recipient
      queryClient.invalidateQueries({
        queryKey: queryKeys.messages.all,
      });

      // If it's a reply (has parentId), invalidate conversation
      if (variables.parentId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.messages.conversation(data.senderId, variables.recipientId),
        });
      }
    },

    onError: (error) => {
      toast.error(error.message || "Failed to send message");
    },
  });
}
