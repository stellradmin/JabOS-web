"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { bulkCheckIn } from "@/server/actions/attendance-actions";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

interface BulkCheckInParams {
  userIds: string[];
  classInstanceId?: string;
}

export function useBulkCheckIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BulkCheckInParams) => {
      const result = await bulkCheckIn(data.userIds, data.classInstanceId);
      if (result.error) {
        throw new Error(result.error);
      }
      return result.success;
    },

    onSuccess: (data, variables) => {
      const count = variables.userIds.length;
      toast.success(`${count} member${count > 1 ? "s" : ""} checked in successfully!`);

      // Invalidate attendance queries
      if (variables.classInstanceId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.attendance.byClass(variables.classInstanceId),
        });
      }
      queryClient.invalidateQueries({
        queryKey: queryKeys.attendance.all,
      });
    },

    onError: (error) => {
      toast.error(error.message || "Failed to bulk check in members");
    },
  });
}
