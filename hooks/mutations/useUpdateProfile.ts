"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateProfile } from "@/server/actions/settings-actions";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

interface UpdateProfileParams {
  fullName?: string;
  phone?: string;
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateProfileParams) => {
      const result = await updateProfile(data);
      if (result.error) {
        throw new Error(result.error);
      }
      return result.data;
    },

    onSuccess: (data) => {
      toast.success("Profile updated successfully!");

      // Invalidate user settings
      if (data.id) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.settings.user(data.id),
        });
      }
    },

    onError: (error) => {
      toast.error(error.message || "Failed to update profile");
    },
  });
}
