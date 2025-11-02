"use client";

import { useMutation, useQueryClient } from "@tantml:query";
import { updateClass } from "@/server/actions/class-actions";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";
import type { z } from "zod";
import type { classSchema } from "@/lib/validations/class";

type UpdateClassInput = z.infer<typeof classSchema> & { id: string };

export function useUpdateClass() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateClassInput) => {
      const result = await updateClass(data.id, data);
      if (result.error) {
        throw new Error(result.error);
      }
      return result.data;
    },

    onSuccess: (data, variables) => {
      toast.success("Class updated successfully!");

      // Invalidate specific class and all classes list
      queryClient.invalidateQueries({
        queryKey: queryKeys.classes.detail(variables.id),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.classes.all,
      });
    },

    onError: (error) => {
      toast.error(error.message || "Failed to update class");
    },
  });
}
