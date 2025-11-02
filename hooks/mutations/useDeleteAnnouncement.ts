"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteAnnouncement } from "@/server/actions/messaging-actions";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

interface DeleteAnnouncementParams {
  announcementId: string;
}

export function useDeleteAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: DeleteAnnouncementParams) => {
      const result = await deleteAnnouncement(data);
      if (result.error) {
        throw new Error(result.error);
      }
      return result.data;
    },

    onSuccess: (data, variables) => {
      toast.success("Announcement deleted successfully");

      // Remove from cache
      queryClient.removeQueries({
        queryKey: queryKeys.announcements.detail(variables.announcementId),
      });

      // Invalidate list
      queryClient.invalidateQueries({
        queryKey: queryKeys.announcements.all,
      });
    },

    onError: (error) => {
      toast.error(error.message || "Failed to delete announcement");
    },
  });
}
