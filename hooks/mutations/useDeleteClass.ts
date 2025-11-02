"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteClass } from "@/server/actions/class-actions";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

interface DeleteClassParams {
  id: string;
}

export function useDeleteClass() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id }: DeleteClassParams) => {
      const result = await deleteClass(id);
      if (result.error) {
        throw new Error(result.error);
      }
      return result.data;
    },

    onSuccess: (data, variables) => {
      toast.success("Class deleted successfully");

      // Remove from cache and invalidate list
      queryClient.removeQueries({
        queryKey: queryKeys.classes.detail(variables.id),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.classes.all,
      });
    },

    onError: (error) => {
      toast.error(error.message || "Failed to delete class");
    },
  });
}
