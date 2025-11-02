"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { pinAnnouncement } from "@/server/actions/messaging-actions";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

interface PinAnnouncementParams {
  announcementId: string;
  isPinned: boolean;
}

export function usePinAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: PinAnnouncementParams) => {
      const result = await pinAnnouncement(data);
      if (result.error) {
        throw new Error(result.error);
      }
      return result.data;
    },

    // Optimistic update for instant feedback
    onMutate: async ({ announcementId, isPinned }) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.announcements.all,
      });

      const previousAnnouncements = queryClient.getQueryData(queryKeys.announcements.all);

      // Optimistically update the announcement
      queryClient.setQueryData(queryKeys.announcements.all, (old: any) => {
        if (!old) return old;
        return old.map((announcement: any) =>
          announcement.id === announcementId
            ? { ...announcement, isPinned }
            : announcement
        );
      });

      return { previousAnnouncements };
    },

    onSuccess: (data, variables) => {
      const action = variables.isPinned ? "pinned" : "unpinned";
      toast.success(`Announcement ${action} successfully`);

      // Refetch to get server state
      queryClient.invalidateQueries({
        queryKey: queryKeys.announcements.all,
      });
    },

    onError: (error, variables, context) => {
      // Rollback on error
      if (context?.previousAnnouncements) {
        queryClient.setQueryData(
          queryKeys.announcements.all,
          context.previousAnnouncements
        );
      }

      toast.error(error.message || "Failed to update announcement");
    },
  });
}
