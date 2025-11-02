"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createAnnouncement } from "@/server/actions/messaging-actions";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";
import type { z } from "zod";
import type { createAnnouncementSchema } from "@/lib/validations/announcement";

type CreateAnnouncementInput = z.infer<typeof createAnnouncementSchema>;

export function useCreateAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateAnnouncementInput) => {
      const result = await createAnnouncement(data);
      if (result.error) {
        throw new Error(result.error);
      }
      return result.data;
    },

    onSuccess: () => {
      toast.success("Announcement created successfully!");

      // Invalidate announcements list
      queryClient.invalidateQueries({
        queryKey: queryKeys.announcements.all,
      });
    },

    onError: (error) => {
      toast.error(error.message || "Failed to create announcement");
    },
  });
}
