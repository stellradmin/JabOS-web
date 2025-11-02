"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cancelBooking } from "@/server/actions/class-actions";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

interface CancelBookingParams {
  bookingId: string;
  classInstanceId?: string;
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ bookingId }: CancelBookingParams) => {
      const result = await cancelBooking(bookingId);
      if (result.error) {
        throw new Error(result.error);
      }
      return result.success;
    },

    onSuccess: (data, variables) => {
      toast.success("Booking cancelled successfully");

      // Invalidate bookings queries
      if (variables.classInstanceId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.bookings.byClass(variables.classInstanceId),
        });
      }
      queryClient.invalidateQueries({
        queryKey: queryKeys.bookings.all,
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.classes.all,
      });
    },

    onError: (error) => {
      toast.error(error.message || "Failed to cancel booking");
    },
  });
}
