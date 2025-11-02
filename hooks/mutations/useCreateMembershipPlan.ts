"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createMembershipPlan } from "@/server/actions/settings-actions";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

interface CreateMembershipPlanParams {
  name: string;
  description?: string;
  price: number;
  billingInterval: "monthly" | "quarterly" | "annual" | "lifetime";
  features?: string[];
  stripePriceId?: string;
  stripeProductId?: string;
}

export function useCreateMembershipPlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateMembershipPlanParams) => {
      const result = await createMembershipPlan(data);
      if (result.error) {
        throw new Error(result.error);
      }
      return result.data;
    },

    onSuccess: () => {
      toast.success("Membership plan created successfully!");

      // Invalidate membership plans list
      queryClient.invalidateQueries({
        queryKey: queryKeys.membershipPlans.all,
      });
    },

    onError: (error) => {
      toast.error(error.message || "Failed to create membership plan");
    },
  });
}
