"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateNotificationSettings } from "@/server/actions/settings-actions";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

interface NotificationSettingsParams {
  emailNotifications?: boolean;
  classReminders?: boolean;
  sparringRequests?: boolean;
  announcements?: boolean;
  messages?: boolean;
}

export function useNotificationSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: NotificationSettingsParams) => {
      const result = await updateNotificationSettings(data);
      if (result.error) {
        throw new Error(result.error);
      }
      return result.data;
    },

    onSuccess: (data) => {
      toast.success("Notification preferences updated!");

      // Invalidate notification settings
      if (data.id) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.settings.notifications(data.id),
        });
      }
    },

    onError: (error) => {
      toast.error(error.message || "Failed to update notification settings");
    },
  });
}
