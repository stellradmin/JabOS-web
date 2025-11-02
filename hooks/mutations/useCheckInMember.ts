"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { checkInMember } from "@/server/actions/attendance-actions";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

interface CheckInMemberParams {
  userId: string;
  classInstanceId?: string;
}

export function useCheckInMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CheckInMemberParams) => {
      const result = await checkInMember(data.userId, data.classInstanceId);
      if (result.error) {
        throw new Error(result.error);
      }
      return result.success;
    },

    // Optimistic update for instant UI feedback
    onMutate: async ({ classInstanceId }) => {
      if (classInstanceId) {
        await queryClient.cancelQueries({
          queryKey: queryKeys.attendance.byClass(classInstanceId),
        });

        const previousAttendance = queryClient.getQueryData(
          queryKeys.attendance.byClass(classInstanceId)
        );

        return { previousAttendance };
      }
    },

    onSuccess: (data, variables) => {
      toast.success("Member checked in successfully!");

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

    onError: (error, variables, context) => {
      if (context?.previousAttendance && variables.classInstanceId) {
        queryClient.setQueryData(
          queryKeys.attendance.byClass(variables.classInstanceId),
          context.previousAttendance
        );
      }

      toast.error(error.message || "Failed to check in member");
    },
  });
}
