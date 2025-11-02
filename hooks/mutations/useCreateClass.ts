"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createClass } from "@/server/actions/class-actions";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";
import type { z } from "zod";
import type { classSchema } from "@/lib/validations/class";

type CreateClassInput = z.infer<typeof classSchema>;

export function useCreateClass() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateClassInput) => {
      const result = await createClass(data);
      if (result.error) {
        throw new Error(result.error);
      }
      return result.data;
    },

    onSuccess: (data) => {
      toast.success("Class created successfully!");

      // Invalidate classes list to show new class
      queryClient.invalidateQueries({
        queryKey: queryKeys.classes.all,
      });
    },

    onError: (error) => {
      toast.error(error.message || "Failed to create class");
    },
  });
}
