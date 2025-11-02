"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { inviteMember } from "@/server/actions/member-actions";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

interface InviteMemberParams {
  email: string;
  role: "member" | "coach";
  fullName: string;
}

export function useInviteMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: InviteMemberParams) => {
      const result = await inviteMember(data);
      if (result.error) {
        throw new Error(result.error);
      }
      return result.data;
    },

    onSuccess: () => {
      toast.success("Member invitation sent successfully!");

      // Invalidate members list to show new member
      queryClient.invalidateQueries({
        queryKey: queryKeys.members.all,
      });
    },

    onError: (error) => {
      toast.error(error.message || "Failed to invite member");
    },
  });
}
