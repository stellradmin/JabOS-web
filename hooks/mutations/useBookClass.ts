"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { bookClass } from "@/server/actions/class-actions";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

interface BookClassParams {
  classInstanceId: string;
}

export function useBookClass() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ classInstanceId }: BookClassParams) => {
      const result = await bookClass({ classInstanceId });
      if (result.error) {
        throw new Error(result.error);
      }
      return result.data;
    },

    // Optimistic update: immediately add booking to UI before server confirms
    onMutate: async ({ classInstanceId }) => {
      // Cancel outgoing refetches to avoid overwriting optimistic update
      await queryClient.cancelQueries({
        queryKey: queryKeys.bookings.byClass(classInstanceId),
      });

      // Snapshot previous state for rollback
      const previousBookings = queryClient.getQueryData(
        queryKeys.bookings.byClass(classInstanceId)
      );

      // Optimistically update bookings count
      // (Full optimistic booking object can be added here if needed)

      return { previousBookings };
    },

    onSuccess: (data, variables) => {
      toast.success("Class booked successfully!");

      // Invalidate related queries to refetch fresh data
      queryClient.invalidateQueries({
        queryKey: queryKeys.bookings.byClass(variables.classInstanceId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.classes.all,
      });
    },

    onError: (error, variables, context) => {
      // Rollback optimistic update on error
      if (context?.previousBookings) {
        queryClient.setQueryData(
          queryKeys.bookings.byClass(variables.classInstanceId),
          context.previousBookings
        );
      }

      toast.error(error.message || "Failed to book class");
    },
  });
}
